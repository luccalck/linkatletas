import { expect, test } from '@playwright/test'
import { journeyPassword, realJourney, request } from './helpers/real-journey.js'

type GoogleTestWindow = Window & {
  calendarTest?: {
    callbacks: Array<(response: { access_token: string }) => void>
  }
}

test('outra conta na mesma aba precisa autorizar o calendario novamente', async ({
  browser,
  baseURL,
}, info) => {
  const origin = baseURL!
  const first = await realJourney(browser, origin, info.project.name)
  const second = await realJourney(browser, origin, info.project.name)
  try {
    const page = first.coach
    await page.addInitScript(() => {
      localStorage.setItem('la_cookie_preferences', JSON.stringify({
        optionalGoogle: true,
        optionalFonts: false,
      }))
    })
    await page.route('https://accounts.google.com/gsi/client', (route) => route.fulfill({
      contentType: 'application/javascript',
      body: `
        window.calendarTest = { callbacks: [] };
        window.google = { accounts: { oauth2: {
          initTokenClient: ({ callback }) => ({
            requestAccessToken: () => window.calendarTest.callbacks.push(callback)
          })
        }}};
      `,
    }))
    const tokens: string[] = []
    await page.route('https://www.googleapis.com/calendar/v3/**', async (route) => {
      const headers = {
        'access-control-allow-origin': origin,
        'access-control-allow-headers': 'authorization,content-type',
        'access-control-allow-methods': 'OPTIONS,POST',
      }
      if (route.request().method() === 'OPTIONS') {
        await route.fulfill({ status: 204, headers })
        return
      }
      tokens.push(route.request().headers().authorization ?? '')
      const event = route.request().postDataJSON() as { id: string; attendees: unknown[] }
      expect(event.attendees).toEqual([])
      await route.fulfill({
        headers,
        json: { id: event.id, hangoutLink: 'https://meet.google.com/abc-defg-hij' },
      })
    })
    const consultations = await Promise.all([first, second].map(async (flow) => (
      await request(flow.athleteContext, origin, 'POST', '/consultations', {
        contractId: flow.contract.id,
        title: 'Consultoria ' + flow.unique,
        description: 'Encontro ficticio para o teste de sessao.',
        startsAt: new Date(Date.now() + 14 * 86400000).toISOString(),
        durationMinutes: 30,
      })
    ).consultation))
    const openGoogle = async (title: string) => {
      await page.locator('article').filter({ hasText: title })
        .getByRole('button', { name: 'Criar evento Google e Meet' }).click()
      await page.getByRole('alertdialog').getByRole('button', { name: 'Continuar com Google' }).click()
    }
    const callbacks = () => page.evaluate(() => (window as GoogleTestWindow).calendarTest?.callbacks.length ?? 0)
    const authorize = (index: number, token: string) => page.evaluate(({ index, token }) => {
      const callback = (window as GoogleTestWindow).calendarTest?.callbacks[index]
      if (!callback) throw new Error('Autorizacao simulada indisponivel.')
      callback({ access_token: token })
    }, { index, token })

    await page.goto('/treinador/consultorias')
    await openGoogle(consultations[0].title)
    await expect.poll(callbacks).toBe(1)
    await page.getByRole('button', { name: 'Sair', exact: true }).click()
    await expect(page).toHaveURL(/\/login$/)
    await page.getByLabel('E-mail', { exact: true }).fill(second.coachUser.email)
    await page.getByLabel('Senha', { exact: true }).fill(journeyPassword)
    await page.getByRole('button', { name: 'Entrar na plataforma', exact: true }).click()
    await page.getByRole('link', { name: 'Agenda e consultorias' }).click()
    await openGoogle(consultations[1].title)
    await expect.poll(callbacks).toBe(2)
    await authorize(0, 'token-da-conta-anterior')
    await authorize(1, 'token-da-conta-atual')
    await expect(page.getByText('Referência do Google Agenda e Meet vinculada à consultoria.')).toBeVisible()
    expect(tokens).toEqual(['Bearer token-da-conta-atual'])
    const previous = await request(first.athleteContext, origin, 'GET', '/consultations')
    expect(previous.consultations[0].externalEventId).toBeFalsy()
    const current = await request(second.athleteContext, origin, 'GET', '/consultations')
    expect(current.consultations[0].externalEventId).toBeTruthy()
  } finally {
    await Promise.all([first.close(), second.close()])
  }
})
