import { readFile } from 'node:fs/promises'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { FastifyInstance } from 'fastify'
import { buildApp } from '../../server/app.js'
import { LEGAL_VERSION } from '../../shared/legal.js'

let app: FastifyInstance

const walkNodes = (
  value: unknown,
  visit: (node: Record<string, unknown>) => void,
) => {
  if (!value || typeof value !== 'object') return
  if (Array.isArray(value)) {
    for (const item of value) walkNodes(item, visit)
    return
  }
  const record = value as Record<string, unknown>
  visit(record)
  for (const child of Object.values(record)) walkNodes(child, visit)
}

beforeAll(async () => {
  app = await buildApp()
  await app.ready()
})

afterAll(async () => app?.close())

describe('documentacao OpenAPI', () => {
  it('entrega a mesma especificacao idempotente no Swagger, na API e no arquivo versionado', async () => {
    const first = await app.inject('/api/openapi.json')
    const second = await app.inject('/api/openapi.json')
    const swagger = await app.inject('/api/docs/json')
    const snapshot = JSON.parse(
      await readFile(
        new URL('../../docs/api/openapi.json', import.meta.url),
        'utf8',
      ),
    )
    expect(first.statusCode).toBe(200)
    expect(second.statusCode).toBe(200)
    expect(swagger.statusCode).toBe(200)
    expect(first.json()).toEqual(snapshot)
    expect(second.json()).toEqual(snapshot)
    expect(swagger.json()).toEqual(snapshot)
    expect(snapshot.openapi).toBe('3.0.3')
    expect(Object.keys(snapshot.paths)).toHaveLength(66)
    expect(Object.keys(snapshot.components.securitySchemes)).toEqual([
      'cookieAuth',
      'bearerAuth',
      'webhookToken',
    ])
  })

  it('garante resumos preenchidos, codigos explicitos e conformidade estrutural OpenAPI 3.0.3 nas 80 operacoes', async () => {
    const spec = (await app.inject('/api/openapi.json')).json()
    const operations: Array<[string, string, Record<string, unknown>]> = []
    for (const [route, methods] of Object.entries(
      spec.paths as Record<string, Record<string, Record<string, unknown>>>,
    )) {
      for (const [method, operation] of Object.entries(methods)) {
        operations.push([method, route, operation])
      }
    }
    expect(operations).toHaveLength(80)

    for (const [method, route, operation] of operations) {
      expect(
        typeof operation.summary === 'string' &&
          operation.summary.trim().length > 0,
        `${method.toUpperCase()} ${route} sem summary`,
      ).toBe(true)
      const responses = operation.responses as Record<string, unknown>
      expect(Object.keys(responses).length).toBeGreaterThan(0)
      expect(responses).not.toHaveProperty('2XX')
      expect(responses).not.toHaveProperty('2xx')

      const params = (operation.parameters ?? []) as Array<{
        in: string
        name: string
        required?: boolean
      }>
      const keys = params.map((item) => `${item.in}:${item.name}`)
      expect(new Set(keys).size).toBe(keys.length)
      for (const match of route.matchAll(/\{(\w+)\}/g)) {
        const found = params.find(
          (item) => item.in === 'path' && item.name === match[1],
        )
        expect(found?.required, `${route} sem parametro ${match[1]}`).toBe(true)
      }
    }

    const schemas = spec.components.schemas as Record<string, unknown>
    walkNodes(spec, (node) => {
      expect(node).not.toHaveProperty('$schema')
      expect(node).not.toHaveProperty('propertyNames')
      expect(node).not.toHaveProperty('const')
      expect(node.type).not.toBe('null')
      if (typeof node.$ref === 'string') {
        expect(Object.keys(node)).toEqual(['$ref'])
        const name = node.$ref.replace('#/components/schemas/', '')
        expect(schemas).toHaveProperty(name)
      }
      if ('exclusiveMinimum' in node) {
        expect(typeof node.exclusiveMinimum).toBe('boolean')
      }
    })
  })

  it('documenta o cadastro versionado, os componentes de verificacao e a resposta real sem sessao', async () => {
    const { paths, components } = (await app.inject('/api/openapi.json')).json()
    for (const route of ['/api/auth/register', '/api/auth/native/register']) {
      const schema =
        paths[route].post.requestBody.content['application/json'].schema
      expect(schema.required).toEqual(
        expect.arrayContaining(['termsAccepted', 'termsVersion']),
      )
      expect(schema.properties.termsAccepted.enum).toEqual([true])
      expect(schema.properties.termsVersion.example).toBe(LEGAL_VERSION)
    }
    expect(paths['/api/auth/register'].post.responses['201'].headers).toHaveProperty(
      'Set-Cookie',
    )
    expect(components.schemas.Verification.properties).toEqual(
      expect.objectContaining({
        documentId: expect.objectContaining({ format: 'uuid', nullable: true }),
        expiresAt: expect.objectContaining({
          format: 'date-time',
          nullable: true,
        }),
        source: { type: 'string' },
      }),
    )
    const session = await app.inject('/api/auth/session')
    expect(session.statusCode).toBe(200)
    expect(session.json()).toEqual({ user: null })
  })

  it('documenta upload multipart, partes binarias, download parcial sem corpo no 416 e legendas WebVTT', async () => {
    const { paths } = (await app.inject('/api/openapi.json')).json()
    expect(
      paths['/api/media'].post.requestBody.content['multipart/form-data'].schema
        .properties.file.format,
    ).toBe('binary')
    const upload = paths['/api/media/uploads/{id}/parts/{part}'].put
    expect(
      upload.requestBody.content['application/octet-stream'].schema.format,
    ).toBe('binary')
    const { responses } = paths['/api/media/{id}/content'].get
    expect(responses['206'].headers).toHaveProperty('Content-Range')
    expect(responses['206'].content['application/pdf'].schema.format).toBe(
      'binary',
    )
    expect(responses['416']).not.toHaveProperty('content')
    const captions = paths['/api/media/{id}/captions'].get.responses
    expect(captions['200'].content['text/vtt'].schema.type).toBe('string')
    expect(captions['404']).toBeDefined()
  })

  it('alinha codigos financeiros, preserva o escopo do webhook e omite rotas internas e WebSocket', async () => {
    const { paths } = (await app.inject('/api/openapi.json')).json()
    for (const route of [
      '/api/billing/config',
      '/api/billing/wallet',
      '/api/billing/plan',
      '/api/billing/plans',
      '/api/billing/summary',
      '/api/admin/billing/jobs',
    ]) {
      expect(paths[route].get.responses['200']).toBeDefined()
      expect(paths[route].get.responses['201']).toBeUndefined()
    }
    expect(paths['/api/billing/checkout'].post.responses['502']).toBeDefined()
    expect(paths['/api/billing/checkout'].post.responses['503']).toBeDefined()
    const webhook = paths['/api/billing/webhook'].post
    expect(webhook.security).toEqual([{ webhookToken: [] }])
    expect(
      webhook.requestBody.content['application/json'].schema.required,
    ).toEqual(['id', 'event', 'dateCreated'])
    expect(webhook.responses['503']).toBeDefined()
    expect(paths['/api/internal/jobs']).toBeUndefined()
    expect(paths['/api/internal/queues']).toBeUndefined()
    expect(paths['/api/events']).toBeUndefined()
  })
})
