import { useEffect, useRef, useState } from 'react'
import { useRemote } from '../../hooks/useRemote'
import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router-dom'
import { message } from '../../utils/errors'
import { api, json } from '../../services/api'
import { PageTitle } from '../../components/ui/PageTitle'
import { Notice, State } from '../../components/ui/Feedback'
import { ShieldCheck, Download, Trash2, Eye, EyeOff } from 'lucide-react'
import { HealthPanel } from './HealthPanel'
import { CookiePreferencesInlinePanel } from '../../components/privacy/CookiePreferences'

interface Consent {
  purpose: string
  granted: boolean
  version: string
  updatedAt: string
}

const consentNames: Record<string, string> = {
  performance: 'Vídeos e dados de performance',
  health: 'Informações de saúde',
  communications: 'Comunicações por e-mail',
}

export function PrivacyPage() {
  const [consentDraft, setConsentDraft] = useState<Record<string, boolean>>({})
  const policy = useRemote<{
    policy: { version: string; text: string; retention: string }
  }>('/privacy/policy')
  const consent = useRemote<{ consents: Consent[] }>('/privacy/consents')
  const { closeAccountSession, user } = useAuth()
  const [deletionOpen, setDeletionOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deletionError, setDeletionError] = useState('')
  const deletionTrigger = useRef<HTMLButtonElement | null>(null)
  const passwordField = useRef<HTMLInputElement | null>(null)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  useEffect(() => {
    if (deletionOpen) passwordField.current?.focus()
  }, [deletionOpen])

  function cancelDeletion() {
    setDeletionOpen(false)
    setPassword('')
    setShowPassword(false)
    setConfirmed(false)
    setDeletionError('')
    deletionTrigger.current?.focus()
  }

  async function deleteAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || deleting || !confirmed) return
    setDeleting(true)
    setDeletionError('')
    try {
      await api('/privacy/delete', json('POST', { password }))
      closeAccountSession()
    } catch (error) {
      setPassword('')
      setShowPassword(false)
      setDeletionError(message(error))
    } finally {
      setDeleting(false)
    }
  }
  async function perform(action: () => Promise<unknown>) {
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      await action()
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy(false)
    }
  }
  async function exportData() {
    const data = await api('/privacy/export')
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    )
    const a = document.createElement('a')
    a.href = url
    a.download = 'linkatletas-meus-dados.json'
    a.click()
    URL.revokeObjectURL(url)
    setSuccess('Exportação dos seus dados preparada.')
  }
  return (
    <>
      <PageTitle
        title="Você decide sobre seus dados"
        description="Controle as finalidades de uso, obtenha uma cópia das informações e gerencie sua conta."
      />
      <Notice error={error} success={success} />
      <State {...policy} retry={policy.reload} />
      <State {...consent} retry={consent.reload} />
      <div className="live-stack">
        {policy.data && (
          <section className="live-panel">
            <h3>
              <ShieldCheck size={20} /> Política de privacidade
            </h3>
            <small>Versão {policy.data.policy.version}</small>
            <p className="exp-policy">{policy.data.policy.text}</p>
            <p className="exp-policy">{policy.data.policy.retention}</p>
            <div className="live-actions">
              <Link className="live-link" to="/privacidade">
                Ler Política de Privacidade completa
              </Link>
              <Link className="live-link" to="/termos">
                Ler Termos de Serviço e regras de cancelamento
              </Link>
            </div>
          </section>
        )}
        {consent.data && (
          <section className="live-panel">
            <h3>Suas autorizações</h3>
            <p>
              Você pode revogar cada finalidade. A revogação impede novas
              coletas e aplica a política de retenção. Estes consentimentos são
              independentes do aceite dos Termos de Serviço.
            </p>
            <fieldset className="consent-fieldset">
              <legend className="sr-only">
                Consentimentos opcionais por finalidade (LGPD)
              </legend>
              {Object.entries(user?.role === 'coach'
                ? { ...consentNames, location: 'Regiao aproximada no mapa' }
                : consentNames).map(([purpose, label]) => {
                const current = consent.data?.consents.find(
                  (c) => c.purpose === purpose,
                )
                const hintId = `consent-meta-${purpose}`
                return (
                  <label className="exp-consent" key={purpose}>
                    <input
                      type="checkbox"
                      disabled={busy || deleting}
                      aria-describedby={hintId}
                      checked={
                        consentDraft[purpose] ?? current?.granted ?? false
                      }
                      onChange={(e) => {
                        const granted = e.target.checked
                        setConsentDraft((previous) => ({
                          ...previous,
                          [purpose]: granted,
                        }))
                        void perform(async () => {
                          await api(
                            '/privacy/consents',
                            json('PUT', { purpose, granted }),
                          )
                          await consent.reload()
                          setSuccess('Preferência de privacidade atualizada.')
                        }).finally(() =>
                          setConsentDraft((previous) => {
                            const next = { ...previous }
                            delete next[purpose]
                            return next
                          }),
                        )
                      }}
                    />
                    <span>
                      <strong>{label}</strong>
                      <small id={hintId}>
                        {current?.updatedAt
                          ? 'Atualizada em ' +
                            new Date(current.updatedAt).toLocaleString('pt-BR')
                          : 'Ainda não concedida'}
                      </small>
                    </span>
                  </label>
                )
              })}
            </fieldset>
          </section>
        )}
        {consent.data?.consents.some(
          (c) => c.purpose === 'health' && c.granted,
        ) && <HealthPanel />}
        <CookiePreferencesInlinePanel />
        <section className="live-panel">
          <h3>Uma cópia para você</h3>
          <p>Baixe suas informações em JSON. O arquivo inclui a lista de anexos ativos, com links que exigem sessão e permissão.</p>
          <button
            type="button"
            className="button button--outline"
            disabled={busy || deleting}
            onClick={() => void perform(exportData)}
          >
            <Download size={17} /> Exportar meus dados
          </button>
        </section>
        <section
          className="live-panel live-stack exp-danger"
          aria-labelledby="account-deletion-title"
          id="excluir-conta"
        >
          <h3 id="account-deletion-title">Encerramento da conta</h3>
          <p>
            Ao excluir a conta, todas as suas sessões são encerradas. A remoção
            dos arquivos privados pode continuar em segundo plano. Assinaturas
            que ainda não foram encerradas ou conciliadas impedem a exclusão.
          </p>
          <div className="live-actions">
            <button
              ref={deletionTrigger}
              type="button"
              className="button button--outline"
              aria-expanded={deletionOpen}
              aria-controls="account-deletion-form"
              disabled={deleting}
              onClick={() => {
                if (deletionOpen) cancelDeletion()
                else setDeletionOpen(true)
              }}
            >
              <Trash2 size={16} aria-hidden="true" /> Excluir conta
            </button>
            <Link className="live-link" to="/privacidade#direitos-e-retencao">
              O que acontece com meus dados?
            </Link>
          </div>
          <form
            id="account-deletion-form"
            className={deletionOpen ? 'live-form' : undefined}
            hidden={!deletionOpen}
            onSubmit={deleteAccount}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && !deleting) cancelDeletion()
            }}
          >
            <div>
              <label htmlFor="account-deletion-password">Confirme sua senha</label>
              <div className="password-field">
                <input
                  id="account-deletion-password"
                  ref={passwordField}
                  name="password"
                  required
                  minLength={8}
                  maxLength={128}
                  disabled={deleting}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setDeletionError('')
                  }}
                />
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>
            <label className="exp-consent">
              <input
                type="checkbox"
                checked={confirmed}
                disabled={deleting}
                onChange={(event) => setConfirmed(event.target.checked)}
                required
              />
              <span>Entendo que esta ação encerra minha conta permanentemente.</span>
            </label>
            <Notice error={deletionError} focusResult />
            <div className="live-actions">
              <button
                type="button"
                className="button button--outline"
                disabled={deleting}
                onClick={cancelDeletion}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="button button--dark"
                disabled={busy || deleting || !confirmed || password.length < 8}
              >
                {deleting ? 'Encerrando conta...' : 'Confirmar exclusão'}
              </button>
            </div>
            {deleting && <p role="status">Aguarde a confirmação do servidor.</p>}
          </form>
        </section>
      </div>
    </>
  )
}
