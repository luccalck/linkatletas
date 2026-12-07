import { expect, test } from '@playwright/test'
import { installWebFixture, webFixture } from './helpers/web-fixture.js'

const pages = {
  athlete: [
    '/atleta',
    '/atleta/descobrir',
    '/atleta/conexoes',
    '/atleta/treino',
    '/atleta/perfil',
    '/atleta/mensagens',
    '/atleta/agenda',
    '/atleta/financeiro',
    '/atleta/avaliacoes',
    '/atleta/notificacoes',
    '/atleta/privacidade',
  ],
  coach: [
    '/treinador',
    '/treinador/alunos',
    '/treinador/treinos',
    '/treinador/perfil',
    '/treinador/mensagens',
    '/treinador/consultorias',
    '/treinador/agenda',
    '/treinador/financeiro',
    '/treinador/avaliacoes',
    '/treinador/notificacoes',
    '/treinador/privacidade',
  ],
  admin: [
    '/admin',
    '/admin/avaliacoes',
    '/admin/financeiro',
    '/admin/notificacoes',
    '/admin/privacidade',
  ],
}

test('menu publico fecha no teclado e ao voltar para a largura de desktop', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Recusar opcionais' }).click()
  const menu = page.locator('#mobile-nav')
  const toggle = page.getByRole('button', { name: 'Abrir menu' })
  await toggle.focus()
  await page.keyboard.press('Enter')
  await expect(menu).toBeVisible()
  await expect(menu.getByRole('link', { name: 'Modalidades' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await expect(menu).toBeHidden()

  await toggle.click()
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(menu).toBeHidden()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.click()
  await menu.getByRole('link', { name: 'Perguntas' }).click()
  await expect(page).toHaveURL(/#perguntas$/)
  await expect(menu).toBeHidden()
})

test('previa de treino acompanha o formulario e reabre com o contexto do botao', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Recusar opcionais' }).click()
  const dialog = page.getByRole('dialog')
  const sport = dialog.locator('#match-sport')
  const goal = dialog.locator('#match-goal')
  const format = dialog.locator('#match-format')
  const result = dialog.locator('#match-result')
  const submit = dialog.getByRole('button', { name: 'Descobrir meu próximo passo' })

  for (const [panel, value] of [
    ['Corrida', 'Corrida'],
    ['Força', 'Musculação'],
    ['Novos caminhos', 'Ciclismo'],
  ]) {
    const trigger = page.getByRole('button', { name: panel, exact: true })
    await page.mouse.move(0, 0)
    await trigger.scrollIntoViewIfNeeded()
    await trigger.focus()
    await expect(trigger).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await page.locator('.sport-panel[data-active="true"] .sport-link').click()
    await expect(sport).toHaveValue(value)
    await expect(goal).toHaveValue('')
    await expect(format).toHaveValue('')
    await submit.click()
    expect(await goal.evaluate((element: HTMLSelectElement) => element.validity.valueMissing)).toBe(true)
    await expect(result).toBeHidden()
    await goal.selectOption({ label: 'Quero começar' })
    await format.selectOption('Online')
    await submit.click()
    await expect(result).toContainText(value)
    await format.selectOption('Presencial')
    await expect(result).toBeHidden()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  }

  await page.locator('.footer-cta__btn').click()
  await expect(sport).toHaveValue('')
  await expect(goal).toHaveValue('')
  await expect(format).toHaveValue('')
  await sport.selectOption('Ciclismo')
  await goal.selectOption({ label: 'Quero começar' })
  await format.selectOption('Online')
  await submit.click()
  await result.getByRole('link', { name: /Criar meu perfil/ }).click()
  await expect(page).toHaveURL(/\/login\?cadastro=1&perfil=atleta$/)
  await expect(page.getByRole('button', { name: 'Sou atleta' })).toHaveAttribute('aria-pressed', 'true')
})

test('a jornada animada libera o foco quando o botao aparece', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Recusar opcionais' }).click()
  const overlay = page.locator('#scroll-expand-overlay')
  const button = overlay.locator('button')
  await expect(overlay).toHaveAttribute('inert', '')
  await button.evaluate((element) => element.focus())
  await expect(button).not.toBeFocused()
  await page.locator('#scroll-expand-track').evaluate((track) => {
    window.scrollTo({
      top: window.scrollY + track.getBoundingClientRect().top + window.innerHeight * 1.3,
      behavior: 'instant',
    })
  })
  await expect(overlay).not.toHaveAttribute('inert', '')
  await button.focus()
  await expect(button).toBeFocused()
})

test('cartoes da pagina inicial levam a previa, as respostas e a politica correta', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Recusar opcionais' }).click()
  const cards = page.locator('.insight-card')
  await cards.getByRole('link', { name: /O match certo/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')

  await cards.getByRole('link', { name: /CREF conferido/ }).click()
  await expect(page).toHaveURL(/#faq-cref$/)
  await expect(page.locator('#faq-cref')).toHaveJSProperty('open', true)
  await cards.getByRole('link', { name: /Treino, vídeo e feedback/ }).click()
  await expect(page).toHaveURL(/#faq-acompanhamento$/)
  await expect(page.locator('#faq-acompanhamento')).toHaveJSProperty('open', true)
  await expect(page.locator('#faq-cref')).toHaveJSProperty('open', false)

  await cards.getByRole('link', { name: /Seus dados/ }).click()
  await expect(page).toHaveURL(/\/privacidade$/)
  await expect(page.getByRole('heading', { level: 1, name: /Política de Privacidade/ })).toBeVisible()
  await page.goto('/#faq-cref')
  await expect(page.locator('#faq-cref')).toHaveJSProperty('open', true)
})

for (const role of ['athlete', 'coach', 'admin'] as const) {
  test('navegacao completa e responsiva de ' + role, async ({ page }) => {
    const state = webFixture(role),
      errors: string[] = []
    await installWebFixture(page, state)
    page.on('pageerror', (error) => errors.push(error.message))
    for (const route of pages[role]) {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(route)
      await expect(page).toHaveURL(new RegExp(route + '$'))
      await expect(
        page.locator('main').getByRole('heading').first(),
      ).toBeVisible()
      await expect(page.getByRole('alert')).toHaveCount(0)
      const links = await page
        .locator('aside a[href]')
        .evaluateAll((elements) =>
          elements.map((element) => element.getAttribute('href')),
        )
      const menuRoutes = pages[role].filter((path) => path !== '/treinador/agenda')
      expect(links.sort()).toEqual(menuRoutes.sort())
      for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 844 })
        await expect
          .poll(() =>
            page.evaluate(
              () => document.documentElement.scrollWidth <= window.innerWidth + 1,
            ),
          )
          .toBe(true)
      }
    }
    await page.goto(pages[role][0])
    await page.getByRole('button', { name: 'Abrir menu' }).click()
    const drawer = page.getByRole('dialog', { name: 'Menu de navegação' })
    await drawer.locator(`a[href="${pages[role][1]}"]`).click()
    await expect(page).toHaveURL(new RegExp(pages[role][1] + '$'))
    await expect(drawer).toBeHidden()
    await expect(page.locator('#main-content')).toBeFocused()
    await page.goto(role === 'admin' ? '/atleta' : '/admin')
    await expect(page).toHaveURL(new RegExp(pages[role][0] + '$'))
    expect(state.unhandled).toEqual([])
    expect(errors).toEqual([])
  })
}

test('visitante navega pelo site e chega ao cadastro de treinador com o perfil correto', async ({
  page,
}) => {
  const state = webFixture('coach')
  state.loggedIn = false
  await installWebFixture(page, state)
  for (const route of [
    '/',
    '/login',
    '/cadastro',
    '/recuperar-senha',
    '/redefinir-senha#token=' + 'a'.repeat(64),
  ]) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(route)
    if (route === '/') {
      await expect(page).toHaveURL(/\/$/)
      await expect(page.getByRole('heading', { level: 1, name: /Seu ritmo/ })).toBeVisible()
    }
    await expect(
      page.locator('main').getByRole('heading').first(),
    ).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 1,
        ),
      )
      .toBe(true)
  }
  await page.goto('/')
  await page.getByRole('button', { name: 'Recusar opcionais' }).click()
  const faq = page.locator('details').filter({ hasText: /Preciso ser atleta profissional/ })
  const question = faq.locator('summary')
  const before = await faq.evaluate((item: HTMLDetailsElement) => item.open)
  await question.click()
  await expect.poll(() => faq.evaluate((item: HTMLDetailsElement) => item.open)).toBe(!before)
  await page
    .getByRole('link', { name: 'Perguntas frequentes', exact: true })
    .click()
  await expect(page).toHaveURL(/#perguntas$/)
  await page
    .getByRole('link', { name: 'Quero treinar atletas', exact: true })
    .click()
  await expect(page.getByRole('button', { name: 'Sou treinador', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page
    .getByLabel('Nome completo', { exact: true })
    .fill('Treinador de demonstracao')
  await page
    .getByLabel('E-mail', { exact: true })
    .fill('visitante@example.invalid')
  await page.getByLabel('Senha', { exact: true }).fill('SenhaJornada123!')
  await page.getByRole('checkbox', { name: /Termos de Serviço/ }).check()
  let submitted: Record<string, unknown> | undefined
  await page.route('**/api/auth/register', (route) => {
    submitted = route.request().postDataJSON()
    state.loggedIn = true
    return route.fulfill({ status: 201, json: { user: state.user } })
  })
  await page
    .getByRole('button', { name: 'Criar minha conta', exact: true })
    .click()
  await expect(page).toHaveURL(/\/treinador$/)
  expect(submitted).toMatchObject({
    role: 'coach',
    name: 'Treinador de demonstracao',
    email: 'visitante@example.invalid',
  })
  expect(state.unhandled).toEqual([])
})

test('cadastro mostra o CREF somente ao treinador e preserva o aceite dos Termos', async ({ page }) => {
  await page.route('**/api/auth/session', (route) =>
    route.fulfill({ json: { user: null, crefLookupRequired: true } }),
  )
  await page.goto('/login?cadastro=1&perfil=treinador')
  const cref = page.getByRole('textbox', { name: 'CREF profissional' })
  await expect(cref).toBeVisible()
  await expect(cref).toHaveAttribute('required', '')
  await expect(cref).toHaveAccessibleDescription(/Somente o registro segue/)
  await expect(page.getByRole('checkbox', { name: /Termos de Serviço/ })).not.toBeChecked()
  await page.getByRole('button', { name: 'Sou atleta', exact: true }).click()
  await expect(cref).toHaveCount(0)
})
