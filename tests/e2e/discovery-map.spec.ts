import { expect, test } from '@playwright/test'
import { installWebFixture, webFixture } from './helpers/web-fixture.js'

test('a busca continua utilizavel quando o mapa falha em tela estreita', async ({ page }) => {
  const fixture = webFixture('athlete')
  await installWebFixture(page, fixture)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type.includes('webgl')) return null
      return Reflect.apply(original, this, [type, ...args])
    } as typeof original
  })
  const fixtureCoach = {
    ...fixture.profile, userId: fixture.contract.coachId, name: fixture.contract.coachName,
    mapLocation: { lat: -23.6, lon: -46.7 },
    verificationReason: 'CREF confirmado na consulta automatica ao CONFEF.',
    score: 100, reasons: [],
  }
  await page.route((url) => url.pathname === '/api/coaches', (route) => route.fulfill({
    json: { coaches: new URL(route.request().url()).searchParams.has('query') ? [] : [fixtureCoach] },
  }))
  await page.goto('/atleta/descobrir')
  await expect(page.getByText(fixtureCoach.verificationReason, { exact: false })).toBeVisible()
  const mapToggle = page.getByRole('button', { name: 'Abrir mapa (OpenStreetMap)' })
  await mapToggle.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('O mapa base esta indisponivel.', { exact: false })).toBeVisible()
  await expect(page.getByRole('heading', { name: fixture.contract.coachName })).toBeVisible()
  await page.getByRole('textbox', { name: 'Nome ou cidade' }).fill('Fora dos resultados')
  await page.getByRole('button', { name: 'Buscar', exact: true }).click()
  await expect(page.getByText('Nenhum resultado desta busca compartilhou', { exact: false })).toBeVisible()
  await expect(page.getByRole('heading', { name: fixture.contract.coachName })).toHaveCount(0)
})

test('a permissao do navegador depende de acao e a previa fecha com Escape', async ({ page }) => {
  const fixture = webFixture('coach')
  await installWebFixture(page, fixture)
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'geolocation', {
      value: {
        getCurrentPosition: (_ok: unknown, denied: (error: { code: number }) => void) => denied({ code: 1 }),
      },
    })
  })
  await page.route('**/api/privacy/consents', (route) => route.fulfill({
    json: { consents: [{ purpose: 'location', granted: true }] },
  }))
  await page.goto('/treinador/perfil')
  const summary = page.getByRole('button', { name: /resumo do meu perfil/i })
  await summary.click()
  await expect(page.getByRole('link', { name: 'Abrir meu perfil' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(summary).toBeFocused()
  await expect(page.getByRole('link', { name: 'Abrir meu perfil' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Usar minha localizacao aproximada' }).click()
  await expect(page.getByText('Nao foi possivel obter a regiao.', { exact: false })).toBeVisible()
})
