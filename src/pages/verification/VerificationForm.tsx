import type { Profile, Verification } from '../../../shared/contracts'
import { parseCref } from '../../../shared/cref'
import { CREF_VERIFICATION_GUIDE } from '../../../shared/legal'
import { useAuth } from '../../context/AuthContext'
import { useRemote } from '../../hooks/useRemote'
import { useEffect, useState } from 'react'
import { uploadFile } from '../../services/media'
import { api, json } from '../../services/api'
import { message } from '../../utils/errors'
import { ShieldCheck } from 'lucide-react'
import { State, Notice } from '../../components/ui/Feedback'
import { Badge } from '../../components/ui/Badge'

export function VerificationForm({
  onChange,
  profile,
}: {
  onChange: () => unknown
  profile: Profile
}) {
  const { user, crefLookupRequired } = useAuth()
  const remote = useRemote<{ verifications: Verification[] }>(
    '/verifications',
  )
  const [cref, setCref] = useState(profile.cref)
  const [qualification, setQualification] = useState(
    profile.qualification || '',
  )
  useEffect(() => {
    setCref(profile.cref)
    setQualification(profile.qualification || '')
  }, [profile.cref, profile.qualification])
  const [evidence, setEvidence] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [documentId, setDocumentId] = useState<string | null>(null)
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      const normalizedCref = parseCref(cref)
      if (crefLookupRequired) {
        await api('/verifications', json('POST', { cref: normalizedCref }))
        setSuccess('CREF confirmado na consulta ao CONFEF.')
        await remote.reload()
        onChange()
        return
      }
      if (!file && !documentId)
        throw new Error('Insira uma imagem ou PDF do CREF para avaliação.')
      let document = documentId
      if (file && !document && user) {
        document = (await uploadFile(file, 'verification', user.id)).media.id
        setDocumentId(document)
      }
      await api(
        '/verifications',
        json('POST', {
          cref: normalizedCref,
          qualification,
          evidence,
          ...(document ? { documentId: document } : {}),
        }),
      )
      setSuccess('Credenciais enviadas. Aguarde a análise do administrador.')
      await remote.reload()
      onChange()
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy(false)
    }
  }
  const pending = remote.data?.verifications.some((v) => v.status === 'pending')
  const approved = profile.verificationStatus === 'approved'
  return (
    <section className="live-panel">
      <div className="live-panel-heading">
        <div>
          <h3>
            <ShieldCheck size={21} /> Verificação profissional
          </h3>
          <p>{crefLookupRequired
            ? 'Consulte o registro no CONFEF usando o numero do CREF e o nome completo do seu perfil.'
            : CREF_VERIFICATION_GUIDE.reviewer}</p>
        </div>
      </div>
      <div className="live-form live-grid-2">
        <label>
          Nome do profissional
          <input value={profile.name} readOnly />
        </label>
        <label>
          CREF cadastrado
          <input value={profile.cref || 'Não informado'} readOnly />
        </label>
      </div>
      {profile.qualification && <p>Formação: {profile.qualification}</p>}
      <p role="status" className="live-muted">
        {crefLookupRequired
          ? approved ? 'Registro profissional confirmado.' : 'Consulte o seu CREF para liberar o perfil na busca.'
          : pending || profile.verificationStatus === 'pending'
          ? 'Aguarde a confirmação do administrador. Seu comprovante foi enviado para avaliação.'
          : approved
            ? 'CREF aprovado pelo administrador.'
            : 'Insira uma imagem do CREF para ser avaliada. Após o envio, aguarde a confirmação do administrador.'}
      </p>
      {!crefLookupRequired && <details className="cref-guide">
        <summary>Entenda os estados da conferência manual do CREF</summary>
        <ul className="legal-list">
          {CREF_VERIFICATION_GUIDE.states.map((state) => (
            <li key={state.status}>
              <strong>{state.label}:</strong> {state.meaning}
            </li>
          ))}
        </ul>
      </details>}
      <State {...remote} retry={remote.reload} />
      {remote.data?.verifications.map((v) => (
        <article className="live-row" key={v.id}>
          <div>
            <strong>{v.cref}</strong>
            {v.qualification && <p>{v.qualification}</p>}
            <p>{v.reason || 'Solicitação enviada para análise.'}</p>
            {v.expiresAt && (
              <small>
                Validade: {new Date(v.expiresAt).toLocaleDateString('pt-BR')}
              </small>
            )}
            {v.documentId && (
              <a
                className="live-link"
                href={'/api/media/' + v.documentId + '/content'}
                target="_blank"
                rel="noreferrer"
              >
                Abrir documento privado
              </a>
            )}
          </div>
          <Badge status={v.status} />
        </article>
      ))}
      {crefLookupRequired && !approved && profile.verificationStatus !== 'suspended' && (
        <form onSubmit={submit} className="live-form">
          <label>
            CREF
            <input value={cref} required maxLength={50} placeholder="Ex.: 012345-G/SC" onChange={(event) => setCref(event.target.value)} />
          </label>
          <Notice error={error} success={success} focusResult />
          <button type="submit" className="button button--dark" disabled={busy}>
            {busy ? 'Consultando...' : 'Consultar CREF'}
          </button>
        </form>
      )}
      {crefLookupRequired && approved && <Notice success={success} focusResult />}
      {!crefLookupRequired && !approved &&
        !pending &&
        profile.verificationStatus !== 'pending' &&
        remote.data &&
        !remote.error && (
          <form onSubmit={submit} className="live-form">
            <label>
              CREF
              <input
                value={cref}
                placeholder="Ex.: 012345-G/SC"
                required
                minLength={4}
                maxLength={50}
                onChange={(e) => setCref(e.target.value)}
              />
            </label>
            <label>
              Formação profissional
              <select
                value={qualification}
                required
                onChange={(e) => setQualification(e.target.value)}
              >
                <option value="">Selecione sua formação</option>
                {[
                  'Bacharelado',
                  'Licenciatura',
                  'Bacharelado e Licenciatura',
                  'Provisionado',
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label>
              Informações adicionais (opcional)
              <textarea
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                maxLength={2000}
                placeholder="Se desejar, inclua um link de consulta ou observações para o administrador."
                rows={3}
              />
            </label>
            <p className="live-muted">
              Finalidade da coleta: conferir sua habilitação profissional antes
              de exibir seu perfil na busca. Seu comprovante é armazenado de
              forma cifrada e acessível apenas a você e ao administrador
              responsável pela análise.
            </p>
            <label>
              Imagem do CREF para avaliação
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                aria-describedby="cref-file-hint"
                required={!documentId}
                onChange={(e) => {
                  setFile(e.target.files?.[0] || null)
                  setDocumentId(null)
                }}
              />
            </label>
            <small id="cref-file-hint" className="live-muted">
              Envie uma imagem legível (JPG, PNG ou WebP) ou PDF da carteira
              profissional (até 10 MiB).
            </small>
            <Notice error={error} success={success} />
            <button className="button button--dark" disabled={busy || pending}>
              {pending
                ? 'Análise em andamento'
                : busy
                  ? 'Enviando…'
                  : 'Enviar para análise'}
            </button>
          </form>
        )}
    </section>
  )
}
