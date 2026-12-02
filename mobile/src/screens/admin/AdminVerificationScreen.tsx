import { useState } from 'react'
import { Alert } from 'react-native'
import type { Verification } from '../../../../shared/contracts'
import { api } from '../../services/api'
import { useRemote } from '../../hooks/useRemote'
import { useAction } from '../../hooks/useAction'
import {
  Body,
  Button,
  Empty,
  Field,
  Heading,
  Notice,
  Panel,
  Row,
} from '../../components/ui'
import { RemoteState } from '../../components/RemoteState'
import { VerificationDocument } from '../../components/media/VerificationDocument'
import { datetime } from '../../utils/format'

function VerificationDecision({
  item,
  reload,
  automatic,
}: {
  item: Verification
  reload: () => Promise<void>
  automatic: boolean
}) {
  const [reason, setReason] = useState(''),
    [expiresAt, setExpiresAt] = useState('')
  const action = useAction()
  const decide = (
    decision: 'approved' | 'rejected' | 'suspended',
    professional = false,
  ) => {
    Alert.alert(
      'Confirmar decisao profissional',
      `${item.coachName}: ${decision}. A decisao ficara registrada com sua justificativa.`,
      [
        { text: 'Voltar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () =>
            void action.run(async () => {
              const expiry =
                !professional && decision === 'approved' && expiresAt
                  ? new Date(`${expiresAt}T23:59:59`).toISOString()
                  : undefined
              await api(
                professional
                  ? `/admin/coaches/${item.coachId}/verification`
                  : `/admin/verifications/${item.id}`,
                'PATCH',
                {
                  status: decision,
                  reason: reason.trim(),
                  ...(!professional && decision === 'approved' && expiry
                    ? { expiresAt: expiry }
                    : {}),
                },
              )
              setReason('')
              await reload()
            }, 'Decisao registrada com auditoria.'),
        },
      ],
    )
  }
  return (
    <Panel>
      <Heading small>{item.coachName}</Heading>
      <Body>
        CREF {item.cref}
        {item.qualification ? ` · ${item.qualification}` : ''}
      </Body>
      <Body>
        Solicitacao: {item.status} | Situacao atual:{' '}
        {item.currentStatus || item.status}
      </Body>
      <Body>{item.evidence}</Body>
      <Body>{item.currentReason || item.reason}</Body>
      {item.expiresAt && <Body>Validade: {datetime(item.expiresAt)}</Body>}
      {item.documentId && (
        <VerificationDocument
          coachId={item.coachId}
          documentId={item.documentId}
        />
      )}
      {action.error && <Notice message={action.error} error />}
      {action.notice && <Notice message={action.notice} />}
      {((item.status === 'pending' && !automatic) ||
        (item.status === 'approved' &&
          ['approved', 'suspended', 'expired'].includes(
            item.currentStatus || 'approved',
          ))) && (
        <>
          <Field
            label="Justificativa da decisao"
            value={reason}
            onChange={setReason}
            multiline
            hint={`De 5 a 1000 caracteres para ${item.coachName}.`}
          />
          {item.status === 'pending' ? (
            <>
              <Field
                label="Validade opcional (AAAA-MM-DD)"
                value={expiresAt}
                onChange={setExpiresAt}
                hint={`Validade do CREF de ${item.coachName}.`}
              />
              <Row>
                <Button
                  title="Aprovar"
                  hint={`Aprovar credencial de ${item.coachName}`}
                  disabled={action.busy || reason.trim().length < 5}
                  onPress={() => decide('approved')}
                />
                <Button
                  title="Recusar"
                  hint={`Recusar credencial de ${item.coachName}`}
                  destructive
                  disabled={action.busy || reason.trim().length < 5}
                  onPress={() => decide('rejected')}
                />
              </Row>
            </>
          ) : (
            <Row>
              <Button
                title="Suspender profissional"
                hint={`Suspender perfil de ${item.coachName}`}
                disabled={
                  action.busy ||
                  reason.trim().length < 5 ||
                  item.currentStatus === 'suspended'
                }
                onPress={() => decide('suspended', true)}
              />
              <Button
                title="Revogar aprovacao"
                hint={`Revogar aprovação de ${item.coachName}`}
                destructive
                disabled={action.busy || reason.trim().length < 5}
                onPress={() => decide('rejected', true)}
              />
            </Row>
          )}
        </>
      )}
    </Panel>
  )
}

export function AdminVerificationScreen() {
  const remote = useRemote<{ verifications: Verification[]; automatic?: boolean }>(
    '/admin/verifications',
  )
  return (
    <>
      <Heading>{remote.data?.automatic ? 'Historico de CREF' : 'Conferência manual de CREF'}</Heading>
      <RemoteState remote={remote} />
      {remote.data?.verifications.map((item) => (
        <VerificationDecision
          key={item.id}
          item={item}
          reload={remote.reload}
          automatic={remote.data?.automatic === true}
        />
      ))}
      {remote.data && !remote.data.verifications.length && (
        <Empty>Nenhuma solicitação registrada.</Empty>
      )}
    </>
  )
}
