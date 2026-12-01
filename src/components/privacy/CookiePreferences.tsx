import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Shield, SlidersHorizontal, X } from 'lucide-react'
import {
  COOKIE_PREFERENCES_EVENT,
  COOKIE_PREFERENCES_KEY,
  applyCookiePreferences,
  readCookiePreferences,
  saveCookiePreferences,
  type CookiePreference,
  type CookiePreferenceInput,
} from '../../services/cookiePreferences'

export function CookiePreferencesManager({
  showBanner = true,
}: {
  showBanner?: boolean
}) {
  const [preference, setPreference] = useState<CookiePreference | null>(() =>
    readCookiePreferences(),
  )
  const [dialogOpen, setDialogOpen] = useState(false)
  const [draftFonts, setDraftFonts] = useState<boolean>(
    () => readCookiePreferences()?.optionalFonts ?? false,
  )
  const [draftGoogle, setDraftGoogle] = useState<boolean>(
    () => readCookiePreferences()?.optionalGoogle ?? false,
  )
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const bannerConfigureRef = useRef<HTMLButtonElement | null>(null)
  const triggerElementRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    applyCookiePreferences()
    const onChanged = () => {
      const current = readCookiePreferences()
      setPreference(current)
      setDraftFonts(current?.optionalFonts ?? false)
      setDraftGoogle(current?.optionalGoogle ?? false)
    }
    const onOpen = () => {
      triggerElementRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null
      const current = readCookiePreferences()
      setDraftFonts(current?.optionalFonts ?? false)
      setDraftGoogle(current?.optionalGoogle ?? false)
      setDialogOpen(true)
    }
    window.addEventListener(COOKIE_PREFERENCES_EVENT, onChanged)
    window.addEventListener('la-open-cookie-dialog', onOpen)
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== COOKIE_PREFERENCES_KEY) return
      applyCookiePreferences()
      onChanged()
      window.dispatchEvent(new Event(COOKIE_PREFERENCES_EVENT))
    }
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(COOKIE_PREFERENCES_EVENT, onChanged)
      window.removeEventListener('la-open-cookie-dialog', onOpen)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialogOpen || !dialog) return
    dialog.showModal()
    closeButtonRef.current?.focus()
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeDialog()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      dialog.close()
    }
  }, [dialogOpen])

  function closeDialog() {
    setDialogOpen(false)
    const previous = triggerElementRef.current
    window.setTimeout(() => {
      if (previous && document.contains(previous)) {
        previous.focus()
      } else {
        bannerConfigureRef.current?.focus()
      }
    }, 0)
  }

  function openDialog(target: HTMLElement | null) {
    triggerElementRef.current = target
    const current = readCookiePreferences()
    setDraftFonts(current?.optionalFonts ?? false)
    setDraftGoogle(current?.optionalGoogle ?? false)
    setDialogOpen(true)
  }

  function decide(input: CookiePreferenceInput) {
    const saved = saveCookiePreferences(input)
    setPreference(saved)
    setDraftFonts(saved.optionalFonts)
    setDraftGoogle(saved.optionalGoogle)
    if (dialogOpen) closeDialog()
  }

  return (
    <>
      {showBanner && preference === null && !dialogOpen && (
        <section
          className="cookie-banner"
          aria-label="Aviso sobre cookies e recursos externos"
        >
          <div className="container cookie-banner__inner">
            <div className="cookie-banner__copy">
              <strong>
                <Shield size={16} /> Cookies essenciais e recursos externos
              </strong>
              <p>
                Usamos apenas o cookie essencial <code>la_session</code> para
                manter sua sessão autenticada. Não usamos analytics nem pixels
                publicitários. Recursos externos opcionais (tipografia remota
                Google Fonts e integração Google Agenda/Meet) ficam desativados
                por padrão até sua escolha granular. Consulte a{' '}
                <Link
                  reloadDocument
                  className="live-link"
                  to="/privacidade#cookies-e-preferencias"
                >
                  Política de Privacidade
                </Link>
                .
              </p>
            </div>
            <div className="cookie-banner__actions">
              <button
                type="button"
                className="button button--outline"
                onClick={() => decide(false)}
              >
                Recusar opcionais
              </button>
              <button
                ref={bannerConfigureRef}
                type="button"
                className="button button--outline"
                onClick={(event) => openDialog(event.currentTarget)}
              >
                <SlidersHorizontal size={16} /> Configurar preferências
              </button>
              <button
                type="button"
                className="button button--outline"
                onClick={() => decide(true)}
              >
                Aceitar opcionais
              </button>
            </div>
          </div>
        </section>
      )}

      {dialogOpen && (
        <dialog
          ref={dialogRef}
          aria-modal="true"
          aria-labelledby="cookie-dialog-title"
          aria-describedby="cookie-dialog-description"
          className="cookie-modal"
          onCancel={(event) => {
            event.preventDefault()
            closeDialog()
          }}
          onClick={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect()
            if (
              event.target === event.currentTarget &&
              (event.clientX < bounds.left || event.clientX >= bounds.right ||
                event.clientY < bounds.top || event.clientY >= bounds.bottom)
            ) closeDialog()
          }}
        >
            <div className="cookie-modal__head">
              <h2 id="cookie-dialog-title">
                Preferências de cookies e recursos externos
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                className="icon-button"
                aria-label="Fechar preferências de cookies"
                onClick={closeDialog}
              >
                <X size={18} />
              </button>
            </div>
            <p id="cookie-dialog-description" className="cookie-modal__lead">
              Conforme o Guia Orientativo de Cookies da ANPD, tecnologias
              estritamente necessárias operam para garantir autenticação e
              segurança. As opções não essenciais vêm desmarcadas por padrão, são
              separadas por finalidade e podem ser recusadas ou revogadas a
              qualquer momento sem prejudicar sua sessão.
            </p>

            <div className="cookie-category">
              <div>
                <strong>1. Estritamente necessários (sempre ativos)</strong>
                <p>
                  Cookie <code>la_session</code> (<code>HttpOnly</code>,{' '}
                  <code>SameSite=Lax</code>, validade de 12h) para manter o
                  acesso autenticado e registro local{' '}
                  <code>la_cookie_preferences</code> para lembrar esta escolha.
                  Base legal: execução de contrato e segurança (art. 7º, V e IX,
                  LGPD).
                </p>
              </div>
              <span className="live-badge live-badge--approved">
                Sempre ativo
              </span>
            </div>

            <label className="cookie-category cookie-category--interactive">
              <input
                type="checkbox"
                checked={draftFonts}
                onChange={(event) => setDraftFonts(event.target.checked)}
              />
              <div>
                <strong>2. Tipografia remota opcional (Google Fonts)</strong>
                <p>
                  Permite baixar as folhas de estilo de{' '}
                  <code>fonts.googleapis.com</code> /{' '}
                  <code>fonts.gstatic.com</code>. Quando desmarcado, a interface
                  usa fontes locais do sistema sem requisições externas. Base
                  legal: consentimento (art. 7º, I, LGPD).
                </p>
              </div>
            </label>

            <label className="cookie-category cookie-category--interactive">
              <input
                type="checkbox"
                checked={draftGoogle}
                onChange={(event) => setDraftGoogle(event.target.checked)}
              />
              <div>
                <strong>
                  3. Integração opcional Google Agenda e Meet (sob demanda)
                </strong>
                <p>
                  Habilita carregar <code>accounts.google.com/gsi/client</code>{' '}
                  somente quando o treinador aciona a criação de reunião na
                  Agenda. Ao desmarcar, o script é removido e eventual token
                  OAuth em memória é revogado. Base legal: consentimento (art.
                  7º, I, LGPD).
                </p>
              </div>
            </label>

            <div className="cookie-modal__actions">
              <button
                type="button"
                className="button button--outline"
                onClick={() => decide(false)}
              >
                Recusar opcionais
              </button>
              <button
                type="button"
                className="button button--outline"
                onClick={() =>
                  decide({
                    optionalFonts: draftFonts,
                    optionalGoogle: draftGoogle,
                  })
                }
              >
                Salvar preferências
              </button>
              <button
                type="button"
                className="button button--outline"
                onClick={() => decide(true)}
              >
                Aceitar opcionais
              </button>
            </div>
        </dialog>
      )}
    </>
  )
}

export function CookiePreferencesInlinePanel() {
  const [preference, setPreference] = useState<CookiePreference | null>(() =>
    readCookiePreferences(),
  )
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    const sync = () => setPreference(readCookiePreferences())
    window.addEventListener(COOKIE_PREFERENCES_EVENT, sync)
    return () => window.removeEventListener(COOKIE_PREFERENCES_EVENT, sync)
  }, [])

  const fontsEnabled = preference?.optionalFonts === true
  const googleEnabled = preference?.optionalGoogle === true

  function update(next: { optionalFonts: boolean; optionalGoogle: boolean }) {
    const saved = saveCookiePreferences(next)
    setPreference(saved)
    setFeedback(
      saved.optionalExternal
        ? 'Preferências de recursos externos opcionais atualizadas neste navegador.'
        : 'Recursos externos opcionais recusados. Sua sessão permanece ativa.',
    )
  }

  return (
    <section className="live-panel" aria-labelledby="cookie-inline-heading">
      <h3 id="cookie-inline-heading">
        <SlidersHorizontal size={19} /> Cookies e recursos externos do navegador
      </h3>
      <p>
        O cookie <code>la_session</code> é estritamente necessário para manter a
        sessão autenticada e permanece ativo durante o login. Abaixo você pode
        controlar separadamente cada recurso externo opcional neste navegador
        sem encerrar sua sessão.
      </p>
      <fieldset className="consent-fieldset">
        <legend className="sr-only">
          Recursos externos opcionais por finalidade neste navegador
        </legend>
        <label className="exp-consent">
          <input
            type="checkbox"
            checked={fontsEnabled}
            onChange={(event) =>
              update({
                optionalFonts: event.target.checked,
                optionalGoogle: googleEnabled,
              })
            }
          />
          <span>
            <strong>Tipografia remota opcional (Google Fonts)</strong>
            <small>
              {preference
                ? `${fontsEnabled ? 'Permitida' : 'Recusada'} em ${new Date(preference.updatedAt).toLocaleString('pt-BR')}`
                : 'Desativada por padrão (usa fontes do sistema)'}
            </small>
          </span>
        </label>
        <label className="exp-consent">
          <input
            type="checkbox"
            checked={googleEnabled}
            onChange={(event) =>
              update({
                optionalFonts: fontsEnabled,
                optionalGoogle: event.target.checked,
              })
            }
          />
          <span>
            <strong>
              Integração opcional Google Agenda e Meet (sob demanda)
            </strong>
            <small>
              {preference
                ? `${googleEnabled ? 'Permitida' : 'Recusada'} em ${new Date(preference.updatedAt).toLocaleString('pt-BR')}`
                : 'Desativada por padrão (nenhuma conexão com Google Identity)'}
            </small>
          </span>
        </label>
      </fieldset>
      {feedback && (
        <p role="status" className="live-success">
          {feedback}
        </p>
      )}
    </section>
  )
}
