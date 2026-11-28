import { Link } from 'react-router-dom'
import { useRemote } from '../../hooks/useRemote'
import { PageTitle } from '../../components/ui/PageTitle'
import { State, Empty } from '../../components/ui/Feedback'
import { CookiePreferencesInlinePanel } from '../../components/privacy/CookiePreferences'

const requestStatusLabel: Record<string, string> = {
  completed: 'Concluído',
  'retained-financial': 'Retido por conciliação financeira',
  pending: 'Em processamento',
}

export function AdminPrivacyPage() {
  const remote = useRemote<{
    requests: {
      id: string
      user_id: string
      status: string
      requested_at: string
      completed_at?: string | null
    }[]
  }>('/admin/privacy/requests')
  return (
    <>
      <PageTitle
        title="Pedidos de privacidade"
        description="Acompanhe a execução automática dos pedidos de encerramento e anonimização registrados pelos titulares."
      />
      <State {...remote} retry={remote.reload} />
      <div className="live-stack">
        <section className="live-panel">
          <h3>Fila e histórico de solicitações</h3>
          <p>
            A exclusão e anonimização de conta ocorrem automaticamente no envio
            do titular após validação de senha e conciliação financeira. Pedidos
            bloqueados por assinatura financeira ativa ficam auditados como
            retidos até o encerramento. Em caso de restauração operacional de
            backup, reaplique eventuais pedidos posteriores ao snapshot.
          </p>
          {remote.data?.requests.map((r) => (
            <article className="live-row" key={r.id}>
              <div>
                <strong>Pedido {r.id.slice(0, 8)}</strong>
                <p>{new Date(r.requested_at).toLocaleString('pt-BR')}</p>
                <small>Conta {r.user_id}</small>
              </div>
              <span
                className={`live-badge ${r.status === 'retained-financial' ? 'live-badge--pending' : 'live-badge--approved'}`}
              >
                {requestStatusLabel[r.status] || r.status}
              </span>
            </article>
          ))}
          {remote.data && !remote.data.requests.length && (
            <Empty>Nenhum pedido registrado.</Empty>
          )}
          <div className="live-actions">
            <Link className="live-link" to="/privacidade">
              Consultar Política de Privacidade pública
            </Link>
            <Link className="live-link" to="/termos">
              Consultar Termos de Serviço
            </Link>
          </div>
        </section>
        <CookiePreferencesInlinePanel />
      </div>
    </>
  )
}
