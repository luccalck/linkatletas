import { LEGAL_VERSION } from '../../shared/legal.js'

export const COOKIE_PREFERENCES_KEY = 'la_cookie_preferences'
export const COOKIE_PREFERENCES_EVENT = 'la-cookie-preferences'
const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap'
const LANDING_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,75..125,200..900;1,75..125,200..900&family=Familjen+Grotesk:ital,wght@0,400..700;1,400..700&family=JetBrains+Mono:wght@400;500;600;700&family=Poppins:wght@700;800&display=swap'

export interface CookiePreference {
  version: string
  optionalExternal: boolean
  optionalFonts: boolean
  optionalGoogle: boolean
  updatedAt: string
}

export type CookiePreferenceInput =
  | boolean
  | {
      optionalFonts: boolean
      optionalGoogle: boolean
    }

let revokeListeners: Array<() => void> = []
let volatilePreference: CookiePreference | null = null

export function onOptionalExternalRevoked(listener: () => void) {
  revokeListeners.push(listener)
  return () => {
    revokeListeners = revokeListeners.filter((item) => item !== listener)
  }
}

export function readCookiePreferences(): CookiePreference | null {
  if (volatilePreference) return volatilePreference
  try {
    const raw = localStorage.getItem(COOKIE_PREFERENCES_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<CookiePreference>
    if (typeof parsed.version === 'string' && parsed.version !== LEGAL_VERSION)
      return null
    const hasCombined = typeof parsed.optionalExternal === 'boolean'
    const hasGranular =
      typeof parsed.optionalFonts === 'boolean' ||
      typeof parsed.optionalGoogle === 'boolean'
    if (!hasCombined && !hasGranular) return null
    const optionalFonts =
      typeof parsed.optionalFonts === 'boolean'
        ? parsed.optionalFonts
        : Boolean(parsed.optionalExternal)
    const optionalGoogle =
      typeof parsed.optionalGoogle === 'boolean'
        ? parsed.optionalGoogle
        : Boolean(parsed.optionalExternal)
    return {
      version:
        typeof parsed.version === 'string' ? parsed.version : LEGAL_VERSION,
      optionalFonts,
      optionalGoogle,
      optionalExternal: optionalFonts || optionalGoogle,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : new Date().toISOString(),
    }
  } catch {
    return null
  }
}

export function optionalFontsAllowed(): boolean {
  return readCookiePreferences()?.optionalFonts === true
}

export function optionalGoogleAllowed(): boolean {
  return readCookiePreferences()?.optionalGoogle === true
}

export function optionalExternalAllowed(): boolean {
  return optionalGoogleAllowed()
}

export function applyCookiePreferences(preference = readCookiePreferences()) {
  if (typeof document !== 'undefined') {
    const fontsAllowed = preference?.optionalFonts === true
    const existingFont = document.querySelector(
      'link[data-la-optional="google-fonts"]',
    )
    if (fontsAllowed) {
      if (!existingFont) {
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = document.body?.id === 'inicio' ? LANDING_FONTS_HREF : GOOGLE_FONTS_HREF
        link.setAttribute('data-la-optional', 'google-fonts')
        document.head.appendChild(link)
      }
    } else if (existingFont) {
      existingFont.remove()
    }
    if (preference?.optionalGoogle !== true) {
      document
        .querySelectorAll('[data-la-optional="google-gsi"]')
        .forEach((node) => node.remove())
    }
  }
  if (preference?.optionalGoogle !== true) {
    revokeListeners.forEach((listener) => listener())
  }
}

export function saveCookiePreferences(
  input: CookiePreferenceInput,
): CookiePreference {
  const optionalFonts =
    typeof input === 'boolean' ? input : Boolean(input.optionalFonts)
  const optionalGoogle =
    typeof input === 'boolean' ? input : Boolean(input.optionalGoogle)
  const next: CookiePreference = {
    version: LEGAL_VERSION,
    optionalFonts,
    optionalGoogle,
    optionalExternal: optionalFonts || optionalGoogle,
    updatedAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(COOKIE_PREFERENCES_KEY, JSON.stringify(next))
    volatilePreference = null
  } catch {
    volatilePreference = next
  }
  applyCookiePreferences(next)
  if (
    typeof window !== 'undefined' &&
    typeof window.dispatchEvent === 'function'
  ) {
    window.dispatchEvent(
      new CustomEvent(COOKIE_PREFERENCES_EVENT, { detail: next }),
    )
  }
  return next
}

export function openCookiePreferencesDialog() {
  if (
    typeof window !== 'undefined' &&
    typeof window.dispatchEvent === 'function'
  ) {
    window.dispatchEvent(new CustomEvent('la-open-cookie-dialog'))
  }
}
