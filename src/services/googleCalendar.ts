import type { CalendarConsultationInput } from './googleCalendar.types.js'
import {
  onOptionalExternalRevoked,
  optionalGoogleAllowed,
} from './cookiePreferences.js'

interface TokenResponse {
  access_token?: string
  error?: string
  error_description?: string
}

interface TokenClient {
  requestAccessToken: (options?: { prompt?: string }) => void
}

interface GoogleOAuth {
  accounts: {
    oauth2: {
      initTokenClient: (config: {
        client_id: string
        scope: string
        callback: (response: TokenResponse) => void
        error_callback?: (error: unknown) => void
      }) => TokenClient
      revoke?: (token: string, done?: () => void) => void
    }
  }
}

declare global {
  interface Window {
    google?: GoogleOAuth
  }
}

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.events.owned'
const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client'

let accessToken = ''
let sessionVersion = 0

function requireGooglePreference() {
  if (!optionalGoogleAllowed()) {
    throw new Error(
      'Ative a integração opcional Google Agenda em Preferências de cookies antes de conectar.',
    )
  }
}

export function clearGoogleCalendarSession() {
  sessionVersion += 1
  const tokenToRevoke = accessToken
  accessToken = ''
  if (typeof window !== 'undefined') {
    if (tokenToRevoke && window.google?.accounts?.oauth2?.revoke) {
      try {
        window.google.accounts.oauth2.revoke(tokenToRevoke, () => undefined)
      } catch {
        // Ignore third-party revocation callback errors after local invalidation.
      }
    }
    if (!optionalGoogleAllowed()) delete window.google
  }
}

onOptionalExternalRevoked(() => {
  clearGoogleCalendarSession()
})

export const googleCalendarConfigured = Boolean(CLIENT_ID)

export const googleCalendarConnected = () => Boolean(accessToken)

function ensureGoogleIdentityScript(): Promise<void> {
  if (typeof document === 'undefined' || window.google?.accounts?.oauth2) {
    return Promise.resolve()
  }
  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-la-optional="google-gsi"]',
  )
  if (existing) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = GSI_SCRIPT_SRC
    script.async = true
    script.defer = true
    script.setAttribute('data-la-optional', 'google-gsi')
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      reject(
        new Error('Não foi possível carregar o Google Identity Services.'),
      )
    }
    document.head.appendChild(script)
  })
}

function waitForGoogleIdentity(): Promise<GoogleOAuth> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve(window.google)
      return
    }
    let attempts = 0
    const timer = window.setInterval(() => {
      attempts += 1
      if (window.google?.accounts?.oauth2) {
        window.clearInterval(timer)
        resolve(window.google)
      } else if (attempts > 50) {
        window.clearInterval(timer)
        reject(
          new Error('Não foi possível carregar o Google Identity Services.'),
        )
      }
    }, 100)
  })
}

export async function connectGoogleCalendar() {
  if (!CLIENT_ID) {
    throw new Error(
      'Adicione VITE_GOOGLE_CLIENT_ID ao arquivo .env para conectar o Google Agenda.',
    )
  }
  requireGooglePreference()
  const version = sessionVersion
  await ensureGoogleIdentityScript()
  const google = await waitForGoogleIdentity()
  requireGooglePreference()
  if (version !== sessionVersion) throw new Error('Autorizacao do Google interrompida.')
  return new Promise<void>((resolve, reject) => {
    const client = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: CALENDAR_SCOPE,
      callback: (response) => {
        if (version !== sessionVersion || !optionalGoogleAllowed()) {
          reject(new Error('Autorizacao do Google interrompida.'))
          return
        }
        if (response.error || !response.access_token) {
          reject(
            new Error(
              response.error_description ||
                'A autorização do Google não foi concluída.',
            ),
          )
          return
        }
        accessToken = response.access_token
        resolve()
      },
      error_callback: () =>
        reject(new Error('A janela de autorização do Google foi fechada.')),
    })
    client.requestAccessToken({ prompt: accessToken ? '' : 'consent' })
  })
}

function addMinutes(date: string, time: string, duration: number) {
  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  const value = new Date(year, month - 1, day, hour, minute + duration)
  const pad = (number: number) => String(number).padStart(2, '0')
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}:00`
}

async function requestCalendarEvent(url: string) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!response.ok) {
    throw new Error(
      'Não foi possível consultar a reunião criada no Google Agenda.',
    )
  }
  return response.json() as Promise<GoogleCalendarEvent>
}

interface GoogleCalendarEvent {
  id: string
  status?: string
  htmlLink?: string
  hangoutLink?: string
  conferenceData?: {
    entryPoints?: Array<{ entryPointType: string; uri: string }>
    createRequest?: { status?: { statusCode?: string } }
  }
}

function deterministicEventId(consultationId?: string): string | undefined {
  if (
    !consultationId ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      consultationId,
    )
  ) {
    return undefined
  }
  return 'la' + consultationId.replaceAll('-', '').toLowerCase()
}

function validateMeetUrl(candidate: string | undefined): string | undefined {
  if (!candidate) return undefined
  let parsed: URL
  try {
    parsed = new URL(candidate)
  } catch {
    throw new Error('O Google não retornou um endereço Meet válido.')
  }
  if (
    parsed.protocol !== 'https:' ||
    parsed.hostname !== 'meet.google.com' ||
    parsed.username ||
    parsed.password
  ) {
    throw new Error('O Google não retornou um endereço Meet válido.')
  }
  return candidate
}

export async function createGoogleMeetEvent(input: CalendarConsultationInput) {
  if (!accessToken) await connectGoogleCalendar()
  requireGooglePreference()
  const version = sessionVersion
  const requireSession = () => {
    if (version !== sessionVersion || !accessToken)
      throw new Error('Autorizacao do Google interrompida.')
    requireGooglePreference()
  }
  const startDateTime = `${input.date}T${input.startTime}:00`
  const endDateTime = addMinutes(input.date, input.startTime, input.duration)
  const eventId = deterministicEventId(input.consultationId)
  const requestId = eventId || crypto.randomUUID()
  const eventBody = {
    ...(eventId ? { id: eventId } : {}),
    summary: 'Consultoria LinkAtletas',
    description:
      'Agendamento criado pelo responsável no LinkAtletas. Sem convites automáticos.',
    start: { dateTime: startDateTime, timeZone: 'America/Sao_Paulo' },
    end: { dateTime: endDateTime, timeZone: 'America/Sao_Paulo' },
    attendees: [] as Array<{ email: string }>,
    conferenceData: {
      createRequest: {
        requestId,
        conferenceSolutionKey: { type: 'hangoutsMeet' },
      },
    },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 24 * 60 },
        { method: 'popup', minutes: 30 },
      ],
    },
  }
  let response = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=none',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventBody),
    },
  )
  requireSession()
  if (response.status === 409 && eventId) {
    response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}?conferenceDataVersion=1`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    )
    requireSession()
  }
  if (!response.ok) {
    if (response.status === 401) accessToken = ''
    const details = (await response.json().catch(() => null)) as {
      error?: { message?: string }
    } | null
    throw new Error(
      details?.error?.message ||
        'O Google Agenda não conseguiu criar a consultoria.',
    )
  }
  let event = (await response.json()) as GoogleCalendarEvent
  if (event.status === 'cancelled') {
    throw new Error(
      'O evento reservado não está disponível. Confira sua agenda Google.',
    )
  }
  for (let attempt = 0; attempt < 4 && !event.hangoutLink; attempt += 1) {
    const videoUri = event.conferenceData?.entryPoints?.find(
      (item) => item.entryPointType === 'video',
    )?.uri
    if (videoUri) break
    await new Promise((resolve) => window.setTimeout(resolve, 700))
    requireSession()
    event = await requestCalendarEvent(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events/${event.id}?conferenceDataVersion=1`,
    )
    requireSession()
  }
  const videoEntry = event.conferenceData?.entryPoints?.find(
    (item) => item.entryPointType === 'video',
  )
  const meetLink = validateMeetUrl(event.hangoutLink || videoEntry?.uri)
  requireSession()
  return {
    googleEventId: event.id,
    calendarLink: event.htmlLink,
    meetLink,
  }
}
