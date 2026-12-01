import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CookiePreferencesManager } from '../src/components/privacy/CookiePreferences'
import { openCookiePreferencesDialog } from '../src/services/cookiePreferences'
import '../src/styles/base.css'
import '../src/styles/application.css'
import './styles.css'
import './integracao.css'
import './script.js'

const cookies = document.getElementById('preferencias-cookies')
if (cookies) {
  createRoot(cookies).render(
    <BrowserRouter>
      <CookiePreferencesManager />
    </BrowserRouter>,
  )
}

document.getElementById('configurar-cookies')?.addEventListener('click', openCookiePreferencesDialog)
