import { expect, test } from '@playwright/test'

for (const status of ['unsubmitted', 'pending', 'approved'] as const) {
  test(`verificação profissional exibe dados salvos: ${status}`, async ({ page }) => {
    const user = { id: 'coach-1', name: 'João da Silva', email: 'coach@example.com', role: 'coach' }
    let uploads = 0
    await page.route('**/api/**', route => {
      const path = new URL(route.request().url()).pathname
      if (path === '/api/media' && route.request().method() === 'POST') {
        uploads++
        return route.fulfill({ status: 400, json: { message: 'Upload inesperado.' } })
      }
      if (path === '/api/auth/session') return route.fulfill({ json: { user } })
      if (path === '/api/privacy/consents') return route.fulfill({ json: { consents: [] } })
      if (path === '/api/map/location') return route.fulfill({ json: { location: null } })
      if (path === '/api/profiles/me') return route.fulfill({ json: { profile: {
        ...user, userId: user.id, city: '', bio: '', sports: [], goals: [], levels: [], availability: [],
        mode: 'online', price: 0, budget: 0, cref: '000123-G/SP', qualification: 'Bacharelado',
        verificationStatus: status, verificationReason: '',
      } } })
      if (path === '/api/verifications') return route.fulfill({ json: { verifications: status === 'unsubmitted' ? [] : [{
        id: 'verification-1', coachId: user.id, coachName: user.name, cref: '000123-G/SP', qualification: 'Bacharelado',
        status, evidence: '', reason: '', documentId: 'document-1',
      }] } })
      return route.fulfill({ json: { notifications: [], unread: 0 } })
    })
    await page.goto('/treinador/perfil')
    await expect(page.getByLabel('Nome do profissional')).toHaveValue(user.name)
    await expect(page.getByLabel('CREF cadastrado')).toHaveValue('000123-G/SP')
    await expect(page.getByText('Formação: Bacharelado', { exact: true })).toBeVisible()
    if (status === 'unsubmitted') {
      await expect(page.getByLabel('CREF', { exact: true })).toHaveValue('000123-G/SP')
      await expect(page.getByRole('combobox', { name: /^Formação profissional/ })).toHaveValue('Bacharelado')
      await expect(page.locator('input[type=file]')).toHaveAttribute('required', '')
      await expect(page.getByRole('button', { name: 'Enviar para análise' })).toBeVisible()
      await page.getByLabel('CREF', { exact: true }).fill('INVALIDO')
      await page.locator('input[type=file]').setInputFiles({ name: 'cref.png', mimeType: 'image/png', buffer: Buffer.from('arquivo ficticio') })
      await page.getByRole('button', { name: /Enviar para an/ }).click()
      await expect(page.getByRole('alert')).toContainText('CREF profissional com UF')
      expect(uploads).toBe(0)
    } else {
      await expect(page.getByRole('button', { name: 'Enviar para análise' })).toHaveCount(0)
      await expect(page.getByText(status === 'pending' ? /Aguarde a confirmação do administrador\. Seu comprovante/ : 'CREF aprovado pelo administrador.', { exact: true })).toBeVisible()
    }
  })
}
