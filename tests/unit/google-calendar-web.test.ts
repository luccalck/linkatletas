import { afterEach, expect, it, vi } from 'vitest'

const consultationId = '11111111-2222-4333-8444-555555555555'
const expectedEventId = 'la11111111222243338444555555555555'
const input = {
  consultationId,
  date: '2026-12-20',
  startTime: '10:00',
  duration: 30,
}
const event = {
  id: expectedEventId,
  hangoutLink: 'https://meet.google.com/abc-defg-hij',
  htmlLink: 'https://calendar.google.com/calendar/event?eid=ficticio',
}

function identity(denied = false) {
  const preferences = new Map([['la_cookie_preferences', '{"optionalGoogle":true}']])
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => preferences.get(key) ?? null,
    setItem: (key: string, value: string) => preferences.set(key, value),
  })
  const revoke = vi.fn((_token: string, done?: () => void) => done?.())
  const init = vi.fn(
    (options: {
      scope: string
      callback: (response: { access_token?: string; error?: string }) => void
    }) => ({
      requestAccessToken: () =>
        options.callback(
          denied
            ? { error: 'access_denied' }
            : { access_token: 'token-ficticio' },
        ),
    }),
  )
  vi.stubEnv(
    'VITE_GOOGLE_CLIENT_ID',
    'cliente-ficticio.apps.googleusercontent.com',
  )
  vi.stubGlobal('window', {
    setInterval,
    clearInterval,
    setTimeout,
    dispatchEvent: vi.fn(),
    google: { accounts: { oauth2: { initTokenClient: init, revoke } } },
  })
  return { init, revoke }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.resetModules()
})

it('nao oferece integracao sem cliente configurado', async () => {
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '')
  const calendar = await import('../../src/services/googleCalendar.js')
  expect(calendar.googleCalendarConfigured).toBe(false)
  await expect(calendar.createGoogleMeetEvent(input)).rejects.toThrow(
    'VITE_GOOGLE_CLIENT_ID',
  )
})

it('cria referencia Meet com ID deterministico idempotente, minimizacao de dados e escopo restrito', async () => {
  const { init } = identity()
  const fetch = vi.fn(
    async () => new Response(JSON.stringify(event), { status: 200 }),
  )
  vi.stubGlobal('fetch', fetch)
  const calendar = await import('../../src/services/googleCalendar.js')
  expect(await calendar.createGoogleMeetEvent(input)).toMatchObject({
    googleEventId: expectedEventId,
    meetLink: event.hangoutLink,
  })
  expect(init).toHaveBeenCalledTimes(1)
  expect(init.mock.calls[0][0].scope).toBe(
    'https://www.googleapis.com/auth/calendar.events.owned',
  )
  const call = fetch.mock.calls[0] as unknown as [string, RequestInit]
  expect(call[0]).toContain(
    '/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=none',
  )
  const body = JSON.parse(String(call[1].body))
  expect(body.id).toBe(expectedEventId)
  expect(body.conferenceData.createRequest.requestId).toBe(expectedEventId)
  expect(body.summary).toBe('Consultoria LinkAtletas')
  expect(body.start.dateTime).toBe('2026-12-20T10:00:00')
  expect(body.end.dateTime).toBe('2026-12-20T10:30:00')
  expect(body.attendees).toEqual([])
  expect(call[1].method).toBe('POST')
})

it('recupera evento existente em caso de conflito 409 idempotente e rejeita URL fora do meet.google.com', async () => {
  identity()
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response('{}', { status: 409 }))
    .mockResolvedValueOnce(new Response(JSON.stringify(event), { status: 200 }))
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: expectedEventId,
          hangoutLink: 'https://malicioso.example.com/sala',
        }),
        { status: 200 },
      ),
    )
  vi.stubGlobal('fetch', fetch)
  const calendar = await import('../../src/services/googleCalendar.js')
  await expect(calendar.createGoogleMeetEvent(input)).resolves.toMatchObject({
    googleEventId: expectedEventId,
    meetLink: event.hangoutLink,
  })
  await expect(calendar.createGoogleMeetEvent(input)).rejects.toThrow(
    'endereço Meet válido',
  )
})

it('bloqueia conexao quando integracao Google foi recusada e revoga token em memoria ao retirar consentimento', async () => {
  const { init, revoke } = identity()
  const store = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  })
  const fetch = vi.fn(
    async () => new Response(JSON.stringify(event), { status: 200 }),
  )
  vi.stubGlobal('fetch', fetch)
  const prefs = await import('../../src/services/cookiePreferences.js')
  const calendar = await import('../../src/services/googleCalendar.js')

  prefs.saveCookiePreferences({ optionalFonts: true, optionalGoogle: false })
  await expect(calendar.createGoogleMeetEvent(input)).rejects.toThrow(
    'Preferências de cookies',
  )
  expect(init).not.toHaveBeenCalled()

  // Re-attach mock identity and allow Google, then revoke and confirm OAuth revoke
  const second = identity()
  prefs.saveCookiePreferences({ optionalFonts: true, optionalGoogle: true })
  await calendar.createGoogleMeetEvent(input)
  expect(calendar.googleCalendarConnected()).toBe(true)

  prefs.saveCookiePreferences({ optionalFonts: true, optionalGoogle: false })
  expect(calendar.googleCalendarConnected()).toBe(false)
  expect(second.revoke).toHaveBeenCalledWith(
    'token-ficticio',
    expect.any(Function),
  )
  expect(revoke).not.toHaveBeenCalled()
})

it('nao cria evento quando o titular recusa a autorizacao', async () => {
  identity(true)
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  const calendar = await import('../../src/services/googleCalendar.js')
  await expect(calendar.createGoogleMeetEvent(input)).rejects.toThrow()
  expect(fetch).not.toHaveBeenCalled()
})

it('exige escolha explicita mesmo com o SDK carregado', async () => {
  const { init } = identity()
  vi.stubGlobal('localStorage', { getItem: () => null })
  const calendar = await import('../../src/services/googleCalendar.js')
  await expect(calendar.connectGoogleCalendar()).rejects.toThrow('Preferências de cookies')
  expect(init).not.toHaveBeenCalled()
})

it('descarta o retorno OAuth quando a preferencia e revogada durante a autorizacao', async () => {
  const { init } = identity()
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  init.mockReturnValueOnce({ requestAccessToken: vi.fn() })
  const prefs = await import('../../src/services/cookiePreferences.js')
  const calendar = await import('../../src/services/googleCalendar.js')
  const pending = calendar.createGoogleMeetEvent(input)
  await vi.waitFor(() => expect(init).toHaveBeenCalledTimes(1))
  prefs.saveCookiePreferences(false)
  init.mock.calls[0][0].callback({ access_token: 'token-ficticio' })
  await expect(pending).rejects.toThrow('Autorizacao do Google interrompida')
  expect(calendar.googleCalendarConnected()).toBe(false)
  expect(fetch).not.toHaveBeenCalled()
})

it('solicita autorizacao novamente depois de resposta de sessao expirada', async () => {
  const { init } = identity()
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: 'Sessao expirada.' } }), {
        status: 401,
      }),
    )
    .mockResolvedValueOnce(new Response(JSON.stringify(event)))
  vi.stubGlobal('fetch', fetch)
  const calendar = await import('../../src/services/googleCalendar.js')
  await expect(calendar.createGoogleMeetEvent(input)).rejects.toThrow(
    'Sessao expirada.',
  )
  await expect(calendar.createGoogleMeetEvent(input)).resolves.toMatchObject({
    googleEventId: expectedEventId,
  })
  expect(init).toHaveBeenCalledTimes(2)
})

it('descarta a autorizacao pendente da conta anterior ao trocar de sessao', async () => {
  const { init } = identity()
  const fetch = vi.fn(async () => new Response(JSON.stringify(event)))
  vi.stubGlobal('fetch', fetch)
  init.mockReturnValueOnce({ requestAccessToken: vi.fn() })
  const calendar = await import('../../src/services/googleCalendar.js')
  const pending = expect(calendar.createGoogleMeetEvent(input)).rejects.toThrow('Autorizacao do Google interrompida')
  await vi.waitFor(() => expect(init).toHaveBeenCalledTimes(1))
  calendar.clearGoogleCalendarSession()
  init.mock.calls[0][0].callback({ access_token: 'token-conta-anterior' })
  await pending
  expect(fetch).not.toHaveBeenCalled()
  await expect(calendar.createGoogleMeetEvent(input)).resolves.toMatchObject({ googleEventId: expectedEventId })
  expect(init).toHaveBeenCalledTimes(2)
  expect(fetch).toHaveBeenCalledTimes(1)
})
