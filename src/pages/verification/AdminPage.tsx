import { useRemote } from '../../hooks/useRemote'
import type { Verification } from '../../../shared/contracts'
import { useRef, useState } from 'react'
import { api, json } from '../../services/api'
import { message } from '../../utils/errors'
import { PageTitle } from '../../components/ui/PageTitle'
import { Notice, State, Empty } from '../../components/ui/Feedback'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Badge } from '../../components/ui/Badge'
import { CREF_VERIFICATION_GUIDE } from '../../../shared/legal'

export function AdminPage() {
  const remote = useRemote<{ verifications: Verification[]; automatic?: boolean }>(
    '/admin/verifications',
  )
  const automatic = remote.data?.automatic === true
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [expirations, setExpirations] = useState<Record<string, string>>({})
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({})
  const [pendingSuspend, setPendingSuspend] = useState<{
    verification: Verification
    status: 'suspended' | 'rejected'
  } | null>(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const reasonRefs = useRef<Record<string, HTMLTextAreaElement | null>>({})
  const confirmTriggerRef = useRef<HTMLButtonElement | null>(null)

  function setCardError(id: string, text: string) {
    setCardErrors((prev) => ({ ...prev, [id]: text }))
    if (text) {
      window.setTimeout(() => reasonRefs.current[id]?.focus(), 0)
    }
  }

  async function review(id: string, status: 'approved' | 'rejected') {
    setBusy(id)
    setError('')
    setSuccess('')
    setCardError(id, '')
    if ((reasons[id] || '').trim().length < 5) {
      const msg =
        'Informe uma justificativa de pelo menos 5 caracteres para registrar a análise.'
      setError(msg)
      setCardError(id, msg)
      setBusy('')
      return
    }
    try {
      await api(
        '/admin/verifications/' + id,
        json('PATCH', {
          status,
          reason: reasons[id] || '',
          ...(status === 'approved' && expirations[id]
            ? {
                expiresAt: new Date(
                  expirations[id] + 'T23:59:59',
                ).toISOString(),
              }
            : {}),
        }),
      )
      setSuccess(
        status === 'approved'
          ? 'Profissional aprovado.'
          : 'Solicitação recusada com justificativa.',
      )
      await remote.reload()
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy('')
    }
  }

  function requestSuspend(v: Verification, status: 'suspended' | 'rejected', trigger: HTMLButtonElement) {
    setError('')
    setSuccess('')
    setCardError(v.id, '')
    if ((reasons[v.id] || '').trim().length < 5) {
      const msg = 'Informe uma justificativa de pelo menos 5 caracteres.'
      setError(msg)
      setCardError(v.id, msg)
      return
    }
    confirmTriggerRef.current = trigger
    setPendingSuspend({ verification: v, status })
  }

  async function executeSuspend(
    v: Verification,
    status: 'suspended' | 'rejected',
  ) {
    setPendingSuspend(null)
    setBusy(v.id)
    setError('')
    setSuccess('')
    try {
      await api(
        '/admin/coaches/' + v.coachId + '/verification',
        json('PATCH', { status, reason: reasons[v.id] }),
      )
      await remote.reload()
      setSuccess('Decisão profissional registrada com auditoria.')
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy('')
    }
  }

  return (
    <>
      <PageTitle
        title="Confiança começa com verificação"
        description={automatic
          ? 'Acompanhe as consultas profissionais e modere registros quando necessario.'
          : 'Conferência documental manual realizada pelo administrador: revise o registro e o comprovante privado antes de aprovar, recusar, suspender ou revogar.'}
      />
      {!automatic && <section className="live-panel">
        <h3>Escopo e estados da conferência manual</h3>
        <p>{CREF_VERIFICATION_GUIDE.reviewer}</p>
        <details className="cref-guide">
          <summary>
            Consultar o efeito de cada estado no perfil do treinador
          </summary>
          <ul className="legal-list">
            {CREF_VERIFICATION_GUIDE.states.map((state) => (
              <li key={state.status}>
                <strong>{state.label}:</strong> {state.meaning}
              </li>
            ))}
          </ul>
        </details>
      </section>}
      <Notice error={error} success={success} />
      <State {...remote} retry={remote.reload} />
      <div className="live-stack">
        {remote.data && !remote.data.verifications.length && (
          <Empty>Nenhum registro para analisar no momento.</Empty>
        )}
        {remote.data?.verifications.map((v) => {
          const cardError = cardErrors[v.id]
          const errorId = `verification-error-${v.id}`
          return (
            <article className="live-panel" key={v.id}>
              <div className="live-panel-heading">
                <div>
                  <h3>{v.coachName}</h3>
                  <p>CREF {v.cref}</p>
                  {v.qualification && <p>Formação: {v.qualification}</p>}
                </div>
                <Badge status={v.currentStatus || v.status} />
              </div>
              <p className="live-muted">
                Resultado desta solicitação: <Badge status={v.status} />
              </p>
              <p className="live-evidence">{v.evidence}</p>
              {v.currentReason && v.currentReason !== v.reason && (
                <p>Situação atual: {v.currentReason}</p>
              )}
              {v.documentId && (
                <a
                  className="button button--outline"
                  href={'/api/media/' + v.documentId + '/content'}
                  target="_blank"
                  rel="noreferrer"
                >
                  Conferir documento privado
                </a>
              )}
              {v.expiresAt && (
                <p className="live-muted">
                  Validade: {new Date(v.expiresAt).toLocaleDateString('pt-BR')}{' '}
                  · Origem{' '}
                  {v.source === 'manual'
                    ? 'conferência manual'
                    : v.source || 'manual'}
                </p>
              )}
              {v.status === 'pending' && !automatic ? (
                <>
                  <label className="live-field">
                    Justificativa da análise
                    <textarea
                      ref={(node) => {
                        reasonRefs.current[v.id] = node
                      }}
                      value={reasons[v.id] || ''}
                      aria-invalid={Boolean(cardError) || undefined}
                      aria-describedby={cardError ? errorId : undefined}
                      onChange={(e) => {
                        setReasons({ ...reasons, [v.id]: e.target.value })
                        if (cardErrors[v.id]) setCardError(v.id, '')
                      }}
                      maxLength={1000}
                      placeholder="Obrigatória para aprovar ou recusar (mínimo 5 caracteres)."
                    />
                  </label>
                  {cardError && (
                    <div id={errorId} role="alert" className="form-error">
                      {cardError}
                    </div>
                  )}
                  <label className="live-field">
                    Validade da aprovação (opcional)
                    <input
                      type="date"
                      value={expirations[v.id] || ''}
                      min={new Date().toLocaleDateString('en-CA')}
                      onChange={(e) =>
                        setExpirations((value) => ({
                          ...value,
                          [v.id]: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <div className="live-actions">
                    <button
                      className="button button--dark"
                      disabled={!!busy}
                      onClick={() => void review(v.id, 'approved')}
                    >
                      Aprovar
                    </button>
                    <button
                      className="button button--outline"
                      disabled={!!busy}
                      onClick={() => void review(v.id, 'rejected')}
                    >
                      Recusar
                    </button>
                  </div>
                </>
              ) : (
                <p>{v.reason || 'Registro aprovado.'}</p>
              )}
              {v.status === 'approved' &&
                (!v.currentStatus ||
                  ['approved', 'suspended', 'expired'].includes(
                    v.currentStatus,
                  )) && (
                  <div className="live-form exp-inline-form">
                    <label>
                      Justificativa da suspensão ou revogação
                      <textarea
                        ref={(node) => {
                          reasonRefs.current[v.id] = node
                        }}
                        minLength={5}
                        maxLength={1000}
                        aria-invalid={Boolean(cardError) || undefined}
                        aria-describedby={cardError ? errorId : undefined}
                        value={reasons[v.id] || ''}
                        onChange={(e) => {
                          setReasons((value) => ({
                            ...value,
                            [v.id]: e.target.value,
                          }))
                          if (cardErrors[v.id]) setCardError(v.id, '')
                        }}
                      />
                    </label>
                    {cardError && (
                      <div id={errorId} role="alert" className="form-error">
                        {cardError}
                      </div>
                    )}
                    <div className="live-actions">
                      <button
                        className="button button--outline"
                        disabled={!!busy || v.currentStatus === 'suspended'}
                        onClick={(event) => requestSuspend(v, 'suspended', event.currentTarget)}
                      >
                        Suspender profissional
                      </button>
                      <button
                        className="button button--outline"
                        disabled={!!busy}
                        onClick={(event) => requestSuspend(v, 'rejected', event.currentTarget)}
                      >
                        Revogar aprovação
                      </button>
                    </div>
                  </div>
                )}
            </article>
          )
        })}
      </div>
      <ConfirmDialog
        open={pendingSuspend !== null}
        triggerRef={confirmTriggerRef}
        title={
          pendingSuspend?.status === 'suspended'
            ? 'Suspender profissional'
            : 'Revogar aprovação profissional'
        }
        description={
          pendingSuspend?.status === 'suspended'
            ? 'Suspender este profissional e remover seu perfil da descoberta?'
            : 'Revogar a aprovação deste profissional com registro de auditoria?'
        }
        confirmLabel="Confirmar decisão"
        busy={!!busy}
        onCancel={() => setPendingSuspend(null)}
        onConfirm={() => {
          if (pendingSuspend) {
            void executeSuspend(
              pendingSuspend.verification,
              pendingSuspend.status,
            )
          }
        }}
      />
    </>
  )
}
