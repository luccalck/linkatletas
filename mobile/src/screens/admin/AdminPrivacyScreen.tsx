import { useRemote } from '../../hooks/useRemote'
import { Body, Empty, Heading, Panel } from '../../components/ui'
import { RemoteState } from '../../components/RemoteState'
import { datetime } from '../../utils/format'

const statusLabel: Record<string, string> = {
  completed: 'Concluído',
  'retained-financial': 'Retido por conciliação financeira',
  pending: 'Em processamento',
}

export function AdminPrivacyScreen() {
  const remote = useRemote<{
    requests: {
      id: string
      user_id: string
      status: string
      requested_at: string
      completed_at?: string | null
      pending_objects: number
      cleanup_attempts: number
    }[]
  }>('/admin/privacy/requests')
  return (
    <>
      <Heading>Pedidos de privacidade</Heading>
      <RemoteState remote={remote} />
      {remote.data?.requests.map((item) => (
        <Panel key={item.id}>
          <Heading small>Pedido {item.id.slice(0, 8)}</Heading>
          <Body>Conta: {item.user_id}</Body>
          <Body>
            {item.status === 'pending' && item.cleanup_attempts > 0
              ? 'Aguardando nova tentativa'
              : statusLabel[item.status] || item.status} | Solicitado em{' '}
            {datetime(item.requested_at)}
          </Body>
          {item.status === 'pending' && item.pending_objects > 0 && (
            <Body>Arquivos pendentes: {item.pending_objects}</Body>
          )}
          {item.completed_at && (
            <Body>Registrado em {datetime(item.completed_at)}</Body>
          )}
        </Panel>
      ))}
      {remote.data && !remote.data.requests.length && (
        <Empty>Nenhum pedido registrado.</Empty>
      )}
    </>
  )
}
