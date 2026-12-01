import { expect, test, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

const password = 'SenhaTeste123!'
const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

test('a revogacao de recursos externos se aplica a outra aba aberta', async ({ page, context }) => {
  await context.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' }),
  )
  await page.goto('/')
  await page.getByRole('button', { name: 'Aceitar opcionais' }).click()
  const other = await context.newPage()
  await other.goto('/')
  const font = other.locator('link[data-la-optional="google-fonts"]')
  await expect(font).toHaveCount(1)
  await page.getByRole('button', { name: 'Preferências de cookies' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Recusar opcionais' }).click()
  await expect(font).toHaveCount(0)
})

async function auditAxe(page: Page, label: string) {
  const result = await new AxeBuilder({ page }).withTags(wcagTags).analyze()
  expect(
    result.violations.map((v) => ({
      route: label,
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  ).toEqual([])
}

async function expectNoHorizontalScroll(page: Page) {
  expect(await page.evaluate(() => {
    const width = document.documentElement.clientWidth
    return Math.max(document.body.scrollWidth, document.documentElement.scrollWidth) <= width + 1
  })).toBe(true)
}

test('paginas legais, preferencias granulares de cookies sem scripts indevidos e sessao preservada apos recusa', async ({
  page,
  browserName,
}) => {
  const thirdPartyRequests: string[] = []
  page.on('request', (request) => {
    const url = request.url()
    if (/google\.com|googleapis\.com|gstatic\.com/i.test(url)) {
      thirdPartyRequests.push(url)
    }
  })
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' }),
  )

  await page.goto('/')
  await expect(
    page.getByRole('region', {
      name: 'Aviso sobre cookies e recursos externos',
    }),
  ).toBeVisible()
  expect(thirdPartyRequests).toEqual([])

  const skipLink = page.getByRole('link', {
    name: 'Pular para o conteúdo principal',
  })
  if (browserName === 'webkit' && process.platform === 'win32') {
    await skipLink.focus()
  } else {
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  }
  await expect(skipLink).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()

  // Open cookie preferences modal, test focus trap, Escape and focus restoration
  const configureBtn = page.getByRole('button', {
    name: 'Configurar preferências',
  })
  await configureBtn.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', {
    name: 'Preferências de cookies e recursos externos',
  })
  await expect(dialog).toBeVisible()
  await auditAxe(page, '/ (cookie dialog open)')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(configureBtn).toBeFocused()

  // Accept optional external resources and verify optional font link appears
  await page.getByRole('button', { name: 'Aceitar opcionais' }).click()
  await expect(
    page.locator('link[data-la-optional="google-fonts"]'),
  ).toHaveCount(1)

  // Public Privacy Policy & Terms of Service accessible without login
  await page.goto('/privacidade')
  await expect(
    page.getByRole('heading', {
      name: /Política de Privacidade e Proteção de Dados/,
    }),
  ).toBeVisible()
  await auditAxe(page, '/privacidade')
  await page.setViewportSize({ width: 320, height: 860 })
  await expectNoHorizontalScroll(page)

  await page.goto('/termos')
  await expect(
    page.getByRole('heading', {
      name: /Termos de Serviço e Condições de Uso/,
    }),
  ).toBeVisible()
  await expect(page.getByText(/BILLING_MODE=academic/)).toBeVisible()
  await expectNoHorizontalScroll(page)
  await page.setViewportSize({ width: 1440, height: 1000 })
  await auditAxe(page, '/termos')

  // Register requires separate Terms acceptance while keeping optional consents unchecked
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  await page.goto('/login?cadastro=1')
  const coachBtn = page.getByRole('button', {
    name: 'Sou treinador',
    exact: true,
  })
  await coachBtn.click()
  await expect(coachBtn).toHaveAttribute('aria-pressed', 'true')
  await page
    .getByRole('button', { name: 'Sou atleta', exact: true })
    .click()
  await page.getByLabel('Nome completo', { exact: true }).fill(`Titular ${unique}`)
  await page
    .getByLabel('E-mail', { exact: true })
    .fill(`titular-${unique}@e2e.local`)
  await page.getByLabel('Senha', { exact: true }).fill(password)

  const termsCheckbox = page.getByRole('checkbox', {
    name: /Termos de Serviço/,
  })
  await expect(termsCheckbox).not.toBeChecked()
  await termsCheckbox.check()
  await page
    .getByRole('button', { name: 'Criar minha conta', exact: true })
    .click()
  await expect(page).toHaveURL(/\/atleta$/)

  // Verify optional LGPD consents are NOT pre-granted after accepting Terms
  await page.goto('/atleta/privacidade')
  await expect(
    page.getByRole('checkbox', { name: /Informações de saúde/ }),
  ).not.toBeChecked()
  await expect(
    page.getByRole('checkbox', { name: /Vídeos e dados de performance/ }),
  ).not.toBeChecked()
  await expect(
    page.getByRole('checkbox', { name: /Comunicações por e-mail/ }),
  ).not.toBeChecked()

  // Refuse/revoke granular optional external resources and confirm la_session remains active
  const fontsCheckbox = page.getByRole('checkbox', {
    name: /Tipografia remota opcional/,
  })
  const googleCheckbox = page.getByRole('checkbox', {
    name: /Integração opcional Google Agenda e Meet/,
  })
  await expect(fontsCheckbox).toBeChecked()
  await expect(googleCheckbox).toBeChecked()
  await fontsCheckbox.uncheck()
  await expect(
    page.locator('link[data-la-optional="google-fonts"]'),
  ).toHaveCount(0)
  await googleCheckbox.uncheck()
  await expect(
    page.getByText(
      'Recursos externos opcionais recusados. Sua sessão permanece ativa.',
    ),
  ).toBeVisible()

  await page.reload()
  await expect(page).toHaveURL(/\/atleta\/privacidade$/)
  await expect(
    page.getByRole('heading', { name: 'Você decide sobre seus dados' }),
  ).toBeVisible()
})

test('auditoria WCAG 2.2 AA e navegacao por teclado em todas as rotas de visitante, atleta, treinador e administrador', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(240_000)
  const ctx = await browser.newContext({
    baseURL,
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 1000 },
  })
  const page = await ctx.newPage()
  try {
    for (const publicRoute of [
      '/',
      '/login',
      '/login?cadastro=1',
      '/recuperar-senha',
    ]) {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(publicRoute)
      if (publicRoute === '/') await page.waitForURL('**/inicio/index.html')
      await auditAxe(page, `${publicRoute} (desktop)`)
      await page.setViewportSize({ width: 390, height: 844 })
      await auditAxe(page, `${publicRoute} (mobile)`)
    }

    // Error state accessibility on login
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto('/login')
    await page.getByLabel('E-mail', { exact: true }).fill('ausente@e2e.local')
    await page.getByLabel('Senha', { exact: true }).fill('SenhaInvalida123!')
    await page
      .getByRole('button', { name: 'Entrar na plataforma', exact: true })
      .click()
    await expect(page.getByRole('alert')).toBeVisible()
    await auditAxe(page, '/login (error state)')

    // Athlete desktop + mobile + keyboard drawer focus return
    await page.getByLabel('E-mail', { exact: true }).fill('emailatleta@email.com')
    await page.getByLabel('Senha', { exact: true }).fill('senhaatleta')
    await page
      .getByRole('button', { name: 'Entrar na plataforma', exact: true })
      .click()
    await expect(page).toHaveURL(/\/atleta$/)
    for (const route of [
      '/atleta',
      '/atleta/descobrir',
      '/atleta/treino',
      '/atleta/perfil',
      '/atleta/conexoes',
      '/atleta/mensagens',
      '/atleta/agenda',
      '/atleta/financeiro',
      '/atleta/avaliacoes',
      '/atleta/notificacoes',
      '/atleta/privacidade',
    ]) {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await auditAxe(page, `${route} (desktop)`)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/atleta')
    await page.waitForLoadState('networkidle')
    await auditAxe(page, '/atleta (mobile)')
    const openMenu = page.getByRole('button', { name: 'Abrir menu', exact: true })
    await openMenu.click()
    await expect(page.locator('#application-sidebar')).toBeVisible()
    await expect(page.locator('#application-sidebar')).toHaveAttribute(
      'aria-modal',
      'true',
    )
    await page.keyboard.press('Escape')
    await expect(page.locator('#application-sidebar')).toBeHidden()
    await expect(openMenu).toBeFocused()
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.getByRole('button', { name: 'Sair', exact: true }).click()
    await expect(page).toHaveURL(/\/login$/)

    // Coach WCAG 2.2 AA (desktop + mobile)
    await page
      .getByLabel('E-mail', { exact: true })
      .fill('emailtreinador@email.com')
    await page.getByLabel('Senha', { exact: true }).fill('senhatreinador')
    await page
      .getByRole('button', { name: 'Entrar na plataforma', exact: true })
      .click()
    await expect(page).toHaveURL(/\/treinador$/)
    for (const route of [
      '/treinador',
      '/treinador/alunos',
      '/treinador/treinos',
      '/treinador/perfil',
      '/treinador/mensagens',
      '/treinador/consultorias',
      '/treinador/financeiro',
      '/treinador/avaliacoes',
      '/treinador/notificacoes',
      '/treinador/privacidade',
    ]) {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await auditAxe(page, `${route} (coach desktop)`)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/treinador')
    await page.waitForLoadState('networkidle')
    await auditAxe(page, '/treinador (coach mobile)')
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.getByRole('button', { name: 'Sair', exact: true }).click()
    await expect(page).toHaveURL(/\/login$/)

    // Admin WCAG 2.2 AA (desktop + mobile)
    await page
      .getByLabel('E-mail', { exact: true })
      .fill(process.env.E2E_ADMIN_EMAIL ?? 'admin@linkatletas.local')
    await page
      .getByLabel('Senha', { exact: true })
      .fill(process.env.E2E_ADMIN_PASSWORD ?? 'SenhaAdmin123!')
    await page
      .getByRole('button', { name: 'Entrar na plataforma', exact: true })
      .click()
    await expect(page).toHaveURL(/\/admin$/)
    for (const route of [
      '/admin',
      '/admin/avaliacoes',
      '/admin/financeiro',
      '/admin/privacidade',
      '/admin/notificacoes',
    ]) {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await auditAxe(page, `${route} (admin desktop)`)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/admin')
    await page.waitForLoadState('networkidle')
    await auditAxe(page, '/admin (admin mobile)')
  } finally {
    await ctx.close()
  }
})
