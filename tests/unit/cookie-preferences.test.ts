import { afterEach, describe, expect, it, vi } from 'vitest'
import { LEGAL_VERSION } from '../../shared/legal.js'
import {
  COOKIE_PREFERENCES_EVENT,
  COOKIE_PREFERENCES_KEY,
  applyCookiePreferences,
  onOptionalExternalRevoked,
  optionalFontsAllowed,
  optionalGoogleAllowed,
  readCookiePreferences,
  saveCookiePreferences,
} from '../../src/services/cookiePreferences.js'

interface FakeNode {
  tagName: string
  rel?: string
  href?: string
  attrs: Record<string, string>
  setAttribute: (name: string, value: string) => void
  remove: () => void
}

function setupMockBrowser(initialRaw?: string) {
  const store = new Map<string, string>()
  if (initialRaw !== undefined) {
    store.set(COOKIE_PREFERENCES_KEY, initialRaw)
  }
  const headNodes: FakeNode[] = []
  const dispatched: CustomEvent[] = []

  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value)
    },
  })

  vi.stubGlobal('document', {
    head: {
      appendChild: (node: FakeNode) => {
        headNodes.push(node)
        return node
      },
    },
    createElement: (tag: string): FakeNode => {
      const node: FakeNode = {
        tagName: tag,
        attrs: {},
        setAttribute(name, value) {
          node.attrs[name] = value
        },
        remove() {
          const idx = headNodes.indexOf(node)
          if (idx >= 0) headNodes.splice(idx, 1)
        },
      }
      return node
    },
    querySelector: (selector: string) => {
      if (selector === 'link[data-la-optional="google-fonts"]') {
        return (
          headNodes.find(
            (n) =>
              n.tagName === 'link' && n.attrs['data-la-optional'] === 'google-fonts',
          ) ?? null
        )
      }
      return null
    },
    querySelectorAll: (selector: string) => {
      if (selector === '[data-la-optional="google-gsi"]') {
        return headNodes.filter(
          (n) => n.attrs['data-la-optional'] === 'google-gsi',
        )
      }
      return []
    },
  })

  vi.stubGlobal('window', {
    dispatchEvent: (event: CustomEvent) => {
      dispatched.push(event)
      return true
    },
  })

  return { store, headNodes, dispatched }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('preferencias granulares de cookies e recursos externos (sem Docker)', () => {
  it('mantem todos os recursos opcionais desativados antes da escolha ou diante de JSON invalido', () => {
    const { headNodes } = setupMockBrowser()
    expect(readCookiePreferences()).toBeNull()
    expect(optionalFontsAllowed()).toBe(false)
    expect(optionalGoogleAllowed()).toBe(false)
    applyCookiePreferences()
    expect(headNodes).toEqual([])

    setupMockBrowser('{json-corrompido')
    expect(readCookiePreferences()).toBeNull()
    expect(optionalFontsAllowed()).toBe(false)
  })

  it('permite controle granular independente entre Google Fonts e Google Agenda/Meet', () => {
    const { headNodes, dispatched } = setupMockBrowser()
    const revoked = vi.fn()
    const unsubscribe = onOptionalExternalRevoked(revoked)
    try {
      // Enable only fonts, keeping Google OAuth disabled
      const savedFontsOnly = saveCookiePreferences({
        optionalFonts: true,
        optionalGoogle: false,
      })
      expect(savedFontsOnly.version).toBe(LEGAL_VERSION)
      expect(optionalFontsAllowed()).toBe(true)
      expect(optionalGoogleAllowed()).toBe(false)
      expect(savedFontsOnly.optionalExternal).toBe(true)
      expect(headNodes).toHaveLength(1)
      expect(headNodes[0].attrs['data-la-optional']).toBe('google-fonts')
      expect(dispatched.at(-1)?.type).toBe(COOKIE_PREFERENCES_EVENT)

      // Simulate an injected google-gsi script and enable both, then revoke all
      saveCookiePreferences(true)
      expect(optionalGoogleAllowed()).toBe(true)
      const gsiNode = (document as unknown as { createElement: (t: string) => FakeNode }).createElement('script')
      gsiNode.setAttribute('data-la-optional', 'google-gsi')
      ;(document.head as unknown as { appendChild: (n: FakeNode) => void }).appendChild(gsiNode)
      expect(headNodes).toHaveLength(2)

      revoked.mockClear()
      const refused = saveCookiePreferences(false)
      expect(refused.optionalExternal).toBe(false)
      expect(optionalFontsAllowed()).toBe(false)
      expect(optionalGoogleAllowed()).toBe(false)
      expect(headNodes).toEqual([])
      expect(revoked).toHaveBeenCalledTimes(1)
    } finally {
      unsubscribe()
    }
  })

  it('preserva compatibilidade com formato anterior { optionalExternal }', () => {
    setupMockBrowser(
      JSON.stringify({
        version: '2026-11-27',
        optionalExternal: true,
        updatedAt: '2026-11-27T00:00:00.000Z',
      }),
    )
    expect(readCookiePreferences()).toMatchObject({
      optionalFonts: true,
      optionalGoogle: true,
      optionalExternal: true,
    })
  })

  it('ignora versao antiga e respeita recusa quando o armazenamento esta bloqueado', () => {
    const { headNodes } = setupMockBrowser(JSON.stringify({
      version: '2000-01-01',
      optionalExternal: true,
    }))
    expect(readCookiePreferences()).toBeNull()
    const denied = () => { throw new Error('Armazenamento indisponivel') }
    vi.stubGlobal('localStorage', { getItem: denied, setItem: denied })
    expect(readCookiePreferences()).toBeNull()
    saveCookiePreferences(false)
    expect(optionalGoogleAllowed()).toBe(false)
    expect(headNodes).toEqual([])
    setupMockBrowser()
    saveCookiePreferences(false)
  })
})
