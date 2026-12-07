import { afterEach, describe, expect, it } from 'vitest'
import type { FastifyInstance } from 'fastify'
import type { Pool } from 'pg'
import { buildApp, FRONTEND_CSP } from '../../server/app.js'
import { hashPassword, newToken, tokenHash } from '../../server/shared/security.js'
import { LEGAL_VERSION, PRIVACY_POLICY_DOCUMENT } from '../../shared/legal.js'

function createMockPool(options?: {
  activeUser?: {
    id: string
    name: string
    email: string
    role: 'athlete' | 'coach' | 'admin'
    passwordHash: string
  }
  hasActiveSubscription?: boolean
}) {
  const queries: Array<{ sql: string; params: unknown[] }> = []
  const client = {
    async query(sql: string, params: unknown[] = []) {
      queries.push({ sql, params })
      if (/^(BEGIN|COMMIT|ROLLBACK|SET LOCAL)/i.test(sql)) {
        return { rows: [], rowCount: 0 }
      }
      if (sql.includes('INSERT INTO users')) {
        return {
          rows: [
            {
              id: '00000000-0000-4000-8000-000000000001',
              name: params[0],
              email: params[1],
              role: params[3],
            },
          ],
          rowCount: 1,
        }
      }
      if (sql.includes('INSERT INTO privacy_requests'))
        return { rows: [{ id: '00000000-0000-4000-8000-000000000098' }], rowCount: 1 }
      if (sql.includes('INSERT INTO verifications'))
        return { rows: [{ id: '00000000-0000-4000-8000-000000000099' }], rowCount: 1 }
      if (sql.includes('SELECT password_hash FROM users')) {
        return options?.activeUser
          ? {
              rows: [{ password_hash: options.activeUser.passwordHash }],
              rowCount: 1,
            }
          : { rows: [{ password_hash: 'hash' }], rowCount: 1 }
      }
      if (sql.includes('FROM billing_subscriptions')) {
        return {
          rows: options?.hasActiveSubscription ? [{ '?column?': 1 }] : [],
          rowCount: options?.hasActiveSubscription ? 1 : 0,
        }
      }
      if (sql.includes('SELECT u.id,u.name,u.email,u.role FROM users u JOIN sessions')) {
        return options?.activeUser
          ? {
              rows: [
                {
                  id: options.activeUser.id,
                  name: options.activeUser.name,
                  email: options.activeUser.email,
                  role: options.activeUser.role,
                },
              ],
              rowCount: 1,
            }
          : { rows: [], rowCount: 0 }
      }
      return { rows: [], rowCount: 0 }
    },
    release() {
      // noop
    },
  }
  const pool = {
    queries,
    async query(sql: string, params: unknown[] = []) {
      return client.query(sql, params)
    },
    async connect() {
      return client
    },
    async end() {
      // noop
    },
  }
  return pool as unknown as Pool & {
    queries: Array<{ sql: string; params: unknown[] }>
  }
}

let app: FastifyInstance | undefined

afterEach(async () => {
  if (app) await app.close()
  app = undefined
})

describe('cabecalhos de seguranca HTTP e contratos de privacidade/termos (sem Docker)', () => {
  it('aplica CSP, X-Frame-Options e Permissions-Policy nas rotas frontend e no-store na API', async () => {
    const pool = createMockPool()
    app = await buildApp({
      pool,
      origin: 'http://localhost:5173',
      secureCookies: false,
    })

    const spaRes = await app.inject({ method: 'GET', url: '/privacidade' })
    expect(spaRes.headers['content-security-policy']).toBe(FRONTEND_CSP)
    expect(spaRes.headers['x-frame-options']).toBe('DENY')
    expect(spaRes.headers['x-content-type-options']).toBe('nosniff')
    expect(spaRes.headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
    expect(spaRes.headers['permissions-policy']).toContain('geolocation=(self)')
    expect(spaRes.headers['permissions-policy']).toContain('camera=()')

    const termsRes = await app.inject({ method: 'GET', url: '/api/privacy/terms' })
    expect(termsRes.statusCode).toBe(200)
    expect(termsRes.headers['cache-control']).toBe('no-store')
    expect(termsRes.headers['content-security-policy']).toBeUndefined()
    expect(termsRes.json().terms.version).toBe(LEGAL_VERSION)
    expect(termsRes.json().terms.sections.length).toBeGreaterThanOrEqual(6)

    const policyRes = await app.inject({
      method: 'GET',
      url: '/api/privacy/policy',
    })
    expect(policyRes.statusCode).toBe(200)
    expect(policyRes.json().document.version).toBe(PRIVACY_POLICY_DOCUMENT.version)
    expect(policyRes.json().terms.version).toBe(LEGAL_VERSION)
  })

  it('exige termsAccepted: true obrigatorio no cadastro web e nativo e grava historico separado', async () => {
    const pool = createMockPool()
    app = await buildApp({
      pool,
      origin: 'http://localhost:5173',
      secureCookies: false,
    })

    const omittedWeb = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      headers: { origin: 'http://localhost:5173' },
      payload: {
        name: 'Sem Campo',
        email: 'sem-campo@unit.local',
        password: 'SenhaTeste123!',
        role: 'athlete',
      },
    })
    expect(omittedWeb.statusCode).toBe(400)

    const falseNative = await app.inject({
      method: 'POST',
      url: '/api/auth/native/register',
      payload: {
        name: 'Recusou Termos',
        email: 'recusou@unit.local',
        password: 'SenhaTeste123!',
        role: 'coach',
        termsAccepted: false,
      },
    })
    expect(falseNative.statusCode).toBe(400)
    expect(falseNative.json().fields?.termsAccepted?.[0]).toContain(
      'Termos de Serviço',
    )

    for (const termsVersion of [undefined, '2026-01-01']) {
      const rejected = await app.inject({
        method: 'POST',
        url: '/api/auth/native/register',
        payload: {
          name: 'Versao dos Termos',
          email: 'versao@unit.local',
          password: 'SenhaTeste123!',
          role: 'athlete',
          termsAccepted: true,
          termsVersion,
        },
      })
      expect(rejected.statusCode).toBe(400)
      expect(rejected.json().code).toBe('TERMS_VERSION_REQUIRED')
    }

    const acceptedNative = await app.inject({
      method: 'POST',
      url: '/api/auth/native/register',
      payload: {
        name: 'Aceitou Termos',
        email: 'aceitou@unit.local',
        password: 'SenhaTeste123!',
        role: 'athlete',
        termsAccepted: true, termsVersion: LEGAL_VERSION,
      },
    })
    expect(acceptedNative.statusCode).toBe(201)
    expect(
      pool.queries.some(
        (q) =>
          q.sql.includes('INSERT INTO consent_history') &&
          q.sql.includes("'terms'") &&
          q.params[1] === LEGAL_VERSION,
      ),
    ).toBe(true)
    expect(
      pool.queries.some((q) => q.sql.includes('INSERT INTO consents(')),
    ).toBe(false)
  })

  it('registra status retained-financial quando exclusao e bloqueada por assinatura ativa', async () => {
    const password = 'SenhaTeste123!'
    const passwordHash = await hashPassword(password)
    const sessionToken = newToken()
    void tokenHash(sessionToken)
    const pool = createMockPool({
      activeUser: {
        id: '00000000-0000-4000-8000-000000000099',
        name: 'Atleta Retido',
        email: 'retido@unit.local',
        role: 'athlete',
        passwordHash,
      },
      hasActiveSubscription: true,
    })
    app = await buildApp({
      pool,
      origin: 'http://localhost:5173',
      secureCookies: false,
    })

    const blocked = await app.inject({
      method: 'POST',
      url: '/api/privacy/delete',
      headers: {
        origin: 'http://localhost:5173',
        authorization: `Bearer ${sessionToken}`,
      },
      payload: { password },
    })
    expect(blocked.statusCode).toBe(409)
    expect(blocked.json().code).toBe('FINANCIAL_RETENTION')
    expect(
      pool.queries.some(
        (q) =>
          q.sql.includes('INSERT INTO privacy_requests') &&
          q.params[1] === 'retained-financial',
      ),
    ).toBe(true)
  })
})

describe('consulta profissional no cadastro', () => {
  const registration = {
    name: 'João Teste',
    email: 'consulta-cref@unit.local',
    password: 'SenhaTeste123!',
    role: 'coach',
    termsVersion: LEGAL_VERSION,
    termsAccepted: true,
    cref: '123-G/SP',
  }

  it('exige os Termos e aprova automaticamente o registro correspondente nos dois clientes', async () => {
    const pool = createMockPool()
    const requests: string[] = []
    app = await buildApp({ pool, crefLookup: async (cref) => {
      requests.push(cref)
      return ['JOAO TESTE']
    } })
    const headers = { origin: 'http://localhost:5173' }
    expect((await app.inject('/api/auth/session')).json()).toEqual({
      user: null, crefLookupRequired: true,
    })
    const rejected = await app.inject({
      method: 'POST', url: '/api/auth/register', headers,
      payload: { ...registration, termsVersion: 'vencida' },
    })
    expect(rejected.statusCode).toBe(400)
    expect(requests).toEqual([])
    for (const route of ['/api/auth/register', '/api/auth/native/register']) {
      const response = await app.inject({ method: 'POST', url: route, headers, payload: registration })
      expect(response.statusCode, response.body).toBe(201)
    }
    expect(requests).toEqual(['000123-G/SP', '000123-G/SP'])
    expect(pool.queries.filter(({ sql }) => sql.includes('INSERT INTO profiles')))
      .toEqual(expect.arrayContaining([expect.objectContaining({ params: [expect.any(String), '000123-G/SP'] })]))
    expect(pool.queries.filter(({ sql }) => sql.includes('verification:confef_confirmed'))).toHaveLength(2)
    expect(pool.queries.filter(({ sql }) => sql.includes("verification_status='approved',"))).toHaveLength(2)
    const termWrites = pool.queries.filter(({ sql }) => sql.includes('INSERT INTO consent_history'))
    expect(termWrites).toHaveLength(2)
    expect(termWrites.every(({ sql, params }) => sql.includes("'terms'") && params[1] === LEGAL_VERSION)).toBe(true)
  })

  it.each([
    { cref: '', matches: ['Joao Teste'], status: 422, code: 'CREF_INVALID' },
    { cref: '123-G/SP', matches: [], status: 422, code: 'CREF_NOT_CONFIRMED' },
    { cref: '123-G/SP', matches: ['Outra Pessoa'], status: 422, code: 'CREF_NAME_MISMATCH' },
    { cref: '123-G/SP', matches: null, status: 503, code: 'CREF_UNAVAILABLE' },
  ])('retorna $code antes de criar a conta', async ({ cref, matches, status, code }) => {
    const pool = createMockPool()
    app = await buildApp({ pool, crefLookup: async () => {
      if (!matches) throw new Error('Consulta fora do ar')
      return matches
    } })
    const response = await app.inject({
      method: 'POST', url: '/api/auth/native/register', payload: { ...registration, cref },
    })
    expect(response.statusCode, response.body).toBe(status)
    expect(response.json().code).toBe(code)
    expect(pool.queries.some(({ sql }) => sql.includes('INSERT INTO users'))).toBe(false)
  })

  it('mantem cadastro de atleta independente da consulta profissional', async () => {
    const pool = createMockPool()
    app = await buildApp({ pool, crefLookup: async () => { throw new Error('Chamada inesperada') } })
    const response = await app.inject({
      method: 'POST', url: '/api/auth/native/register',
      payload: { ...registration, role: 'athlete', cref: undefined },
    })
    expect(response.statusCode, response.body).toBe(201)
  })
})
