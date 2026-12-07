import { z } from 'zod'
import { parseCref } from '../../shared/cref.js'
import { fail } from '../shared/errors.js'

const registryUrl = 'https://www.confef.org.br/registrados/'
const responseUrl = 'https://www.confef.org.br/api/consulta/registrados/datatable'
const registryResponse = z.object({
  _search: z.string(),
  recordsFiltered: z.int().nonnegative(),
  data: z.array(z.object({ Nome: z.string(), Registro: z.string(), UF: z.string() })),
})
export const normalizeRegistryName = (value: string) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').trim().replace(/\s+/g, ' ').toUpperCase()

export type CrefLookup = (cref: string) => Promise<string[]>

export function readCrefMatches(payload: unknown, cref: string) {
  const result = registryResponse.parse(payload)
  if (result._search !== cref || result.recordsFiltered < result.data.length)
    throw new Error('Resposta de consulta inconsistente.')
  if (result.recordsFiltered !== result.data.length) return []
  const uf = cref.split('/')[1].slice(0, 2)
  return result.data.filter((row) => {
    if (row.UF.trim().toUpperCase() !== uf) return false
    try {
      return parseCref(row.Registro) === cref
    } catch {
      return false
    }
  }).map((row) => row.Nome)
}

let lookupInProgress = false
let registryRetryAt = 0

function checkRegistryResponse(status: number) {
  if (status === 429) registryRetryAt = Date.now() + 60_000
  if (status < 200 || status >= 300) throw new Error('Consulta CONFEF indisponivel.')
}

export async function lookupCref(cref: string): Promise<string[]> {
  if (Date.now() < registryRetryAt) throw new Error('Consulta profissional temporariamente indisponivel.')
  if (lookupInProgress) throw new Error('Consulta profissional ocupada.')
  lookupInProgress = true
  try {
    const { chromium } = await import('playwright-core')
    const serverless = process.env.VERCEL === '1'
      ? (await import('@sparticuz/chromium')).default
      : undefined
    const browser = await chromium.launch({
      headless: true,
      chromiumSandbox: !serverless,
      args: serverless ? ['--no-zygote', '--single-process'] : undefined,
      timeout: 8_000,
      executablePath: process.env.CREF_BROWSER_EXECUTABLE_PATH || await serverless?.executablePath(),
    })
    try {
      const page = await browser.newPage({ acceptDownloads: false })
      const listing = await page.goto(registryUrl, { waitUntil: 'domcontentloaded', timeout: 9_000 })
      if (!listing) throw new Error('Listagem CONFEF sem resposta.')
      checkRegistryResponse(listing.status())
      const search = page.locator('#input-busca-registrados')
      await search.fill(cref, { timeout: 2_500 })
      const [response] = await Promise.all([
        page.waitForResponse(
          (candidate) => candidate.url() === responseUrl && candidate.request().method() === 'POST',
          { timeout: 12_000 },
        ),
        page.locator('#form-busca button').click({ timeout: 2_500 }),
      ])
      checkRegistryResponse(response.status())
      return readCrefMatches(await response.json(), cref)
    } finally {
      await browser.close()
    }
  } finally {
    lookupInProgress = false
  }
}

export async function confirmCref(name: string, value: string | undefined, lookup: CrefLookup) {
  let cref: string
  try {
    cref = parseCref(value ?? '')
  } catch {
    fail(422, 'CREF_INVALID', 'Informe um CREF com categoria e UF, como 123456-G/SP.')
  }

  let matches: string[]
  try {
    matches = await lookup(cref)
  } catch {
    fail(503, 'CREF_UNAVAILABLE', 'Consulta profissional indisponivel. Aguarde um minuto e tente novamente.')
  }

  if (matches.length !== 1)
    fail(422, 'CREF_NOT_CONFIRMED', 'O registro nao foi confirmado na consulta profissional. Confira o numero informado.')
  if (normalizeRegistryName(matches[0]) !== normalizeRegistryName(name))
    fail(422, 'CREF_NAME_MISMATCH', 'Informe o nome completo que consta no registro profissional.')
  return cref
}
