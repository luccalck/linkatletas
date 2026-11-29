import { useState } from 'react'
import { useRemote } from '../../hooks/useRemote'
import { useAuth } from '../../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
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
  const { refresh } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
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
              {Object.entries(consentNames).map(([purpose, label]) => {
                const current = consent.data?.consents.find(
                  (c) => c.purpose === purpose,
                )
                const hintId = `consent-meta-${purpose}`
                return (
                  <label className="exp-consent" key={purpose}>
                    <input
                      type="checkbox"
                      disabled={busy}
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
            disabled={busy}
            onClick={() => void perform(exportData)}
          >
            <Download size={17} /> Exportar meus dados
          </button>
        </section>
        <form
          className="live-panel live-form exp-danger"
          onSubmit={(e) => {
            e.preventDefault()
            if (!confirmed) return
            void perform(async () => {
              await api('/privacy/delete', json('POST', { password }))
              await refresh()
              navigate('/login', { replace: true })
            })
          }}
        >
          <h3>Encerrar e solicitar exclusão da conta</h3>
          <p>
            Sua sessão será encerrada quando o pedido for aceito. A limpeza dos arquivos continua em segundo plano.
            Se houver uma cobrança em conciliação, refaça o pedido depois da regularização.
          </p>
          <label>
            Confirme sua senha
            <div className="password-field">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                aria-invalid={Boolean(error) || undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
          <label className="exp-consent">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              required
            />
            <span>Entendo que esta ação encerra minha conta.</span>
          </label>
          <button
            className="button button--outline"
            disabled={busy || !confirmed}
          >
            <Trash2 size={16} /> Encerrar minha conta
          </button>
        </form>
      </div>
    </>
  )
}
