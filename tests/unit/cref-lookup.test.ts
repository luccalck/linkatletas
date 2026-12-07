import { describe, expect, it, vi } from 'vitest'
import { lookupCref } from '../../server/services/cref-lookup.js'

const browser = vi.hoisted(() => {
  const fill = vi.fn()
  const click = vi.fn()
  const goto = vi.fn(async () => ({ status: (): number => 200 }))
  const close = vi.fn()
  const waitForResponse = vi.fn()
  const newPage = vi.fn(() => ({
    goto, waitForResponse,
    locator: () => ({ fill, click }),
  }))
  return { fill, click, goto, close, waitForResponse, newPage }
})

vi.mock('playwright-core', () => ({
  chromium: { launch: vi.fn(async () => browser) },
}))

describe('consulta publica de CREF usando o formulario do conselho', () => {
  it('pesquisa apenas o registro e encerra o navegador depois de comparar o retorno', async () => {
    browser.waitForResponse.mockResolvedValueOnce({
      status: () => 200,
      json: async () => ({
        _search: '000123-G/SP', recordsFiltered: 2,
        data: [
          { Nome: 'Treinador Teste', Registro: '123-G/SP', UF: 'SP' },
          { Nome: 'Outra Pessoa', Registro: '123-G/RJ', UF: 'RJ' },
        ],
      }),
    })
    await expect(lookupCref('000123-G/SP')).resolves.toEqual(['Treinador Teste'])
    expect(browser.fill.mock.calls.at(-1)?.[0]).toBe('000123-G/SP')
    expect(browser.close).toHaveBeenCalledTimes(1)
  })

  it('encerra o navegador mesmo quando a fonte publica recusa a consulta', async () => {
    browser.close.mockClear()
    browser.waitForResponse.mockResolvedValueOnce({ status: () => 503 })
    await expect(lookupCref('000123-G/SP')).rejects.toThrow()
    expect(browser.close).toHaveBeenCalledTimes(1)
  })

  it('aguarda um minuto apos o conselho limitar a consulta', async () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(100_000)
    browser.goto.mockResolvedValueOnce({ status: () => 429 })
    try {
      await expect(lookupCref('000123-G/SP')).rejects.toThrow('Consulta CONFEF indisponivel.')
      browser.goto.mockClear()
      await expect(lookupCref('000123-G/SP')).rejects.toThrow('Consulta profissional temporariamente indisponivel.')
      expect(browser.goto).not.toHaveBeenCalled()

      clock.mockReturnValue(160_000)
      browser.waitForResponse.mockResolvedValueOnce({
        status: () => 200,
        json: async () => ({ _search: '000123-G/SP', recordsFiltered: 0, data: [] }),
      })
      await expect(lookupCref('000123-G/SP')).resolves.toEqual([])
      expect(browser.goto).toHaveBeenCalledTimes(1)
    } finally {
      clock.mockRestore()
    }
  })
})
