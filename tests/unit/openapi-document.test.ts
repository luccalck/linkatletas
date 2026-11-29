import { readFile } from 'node:fs/promises'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { FastifyInstance } from 'fastify'
import { buildApp } from '../../server/app.js'
import { LEGAL_VERSION } from '../../shared/legal.js'

let app: FastifyInstance

beforeAll(async () => {
  app = await buildApp()
  await app.ready()
})

afterAll(async () => app?.close())

describe('documentacao OpenAPI', () => {
  it('entrega a mesma especificacao no Swagger, na API e no arquivo versionado', async () => {
    const runtime = await app.inject('/api/openapi.json')
    const swagger = await app.inject('/api/docs/json')
    const snapshot = JSON.parse(
      await readFile(
        new URL('../../docs/api/openapi.json', import.meta.url),
        'utf8',
      ),
    )
    expect(runtime.statusCode).toBe(200)
    expect(swagger.statusCode).toBe(200)
    expect(runtime.json()).toEqual(snapshot)
    expect(swagger.json()).toEqual(snapshot)
  })

  it('documenta o cadastro versionado e a resposta real quando a sessao esta ausente', async () => {
    const { paths } = (await app.inject('/api/openapi.json')).json()
    for (const route of ['/api/auth/register', '/api/auth/native/register']) {
      const schema =
        paths[route].post.requestBody.content['application/json'].schema
      expect(schema.required).toEqual(
        expect.arrayContaining(['termsAccepted', 'termsVersion']),
      )
      expect(schema.properties.termsAccepted.enum).toEqual([true])
      expect(schema.properties.termsVersion.example).toBe(LEGAL_VERSION)
    }
    const session = await app.inject('/api/auth/session')
    expect(session.statusCode).toBe(200)
    expect(session.json()).toEqual({ user: null })
  })

  it('documenta upload multipart, partes binarias e download parcial sem corpo no erro 416', async () => {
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
  })

  it('preserva o escopo do webhook e omite rotas operacionais e o canal WebSocket', async () => {
    const { paths } = (await app.inject('/api/openapi.json')).json()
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
