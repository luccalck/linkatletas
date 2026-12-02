import { useState } from 'react'
import * as DocumentPicker from 'expo-document-picker'
import type { Verification } from '../../../../shared/contracts'
import { CREF_VERIFICATION_GUIDE } from '../../../../shared/legal'
import { api, upload } from '../../services/api'
import { useSession } from '../../context/SessionContext'
import { useRemote } from '../../hooks/useRemote'
import { useAction } from '../../hooks/useAction'
import {
  Body,
  Button,
  Choices,
  Field,
  Heading,
  Notice,
  Panel,
} from '../../components/ui'
import { RemoteState } from '../../components/RemoteState'
import { VerificationDocument } from '../../components/media/VerificationDocument'

const statusLabels: Record<string, string> = {
  unsubmitted: 'Não enviado',
  pending: 'Pendente (aguardando análise manual do administrador)',
  approved: 'Aprovado (visível na busca de atletas)',
  rejected: 'Recusado / reprovado (exige nova comprovação)',
  suspended: 'Suspenso pelo administrador',
  expired: 'Expirado (exige renovação documental)',
}

const qualificationOptions = [
  { id: '', label: 'Não informar' },
  { id: 'Bacharelado', label: 'Bacharelado' },
  { id: 'Licenciatura', label: 'Licenciatura' },
  { id: 'Bacharelado e Licenciatura', label: 'Bacharelado e Licenciatura' },
  { id: 'Provisionado', label: 'Provisionado' },
]

export function CoachVerification({
  currentStatus,
  onChange,
}: {
  currentStatus: string
  onChange: () => Promise<void>
}) {
  const user = useSession(),
    remote = useRemote<{ verifications: Verification[]; automatic?: boolean }>('/verifications'),
    action = useAction()
  const [cref, setCref] = useState(''),
    [qualification, setQualification] = useState(''),
    [evidence, setEvidence] = useState('')
  const [document, setDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null)
  const [documentId, setDocumentId] = useState<string | null>(null)
  const [showStates, setShowStates] = useState(false)
  const automatic = remote.data?.automatic === true
  const pending = remote.data?.verifications.some(
    (item) => item.status === 'pending',
  )
  return (
    <Panel>
      <Heading small>{automatic ? 'Consulta automatica de CREF' : 'Conferência profissional manual'}</Heading>
      <Body>
        {automatic
          ? currentStatus === 'approved' ? 'Registro profissional confirmado.' : 'Consulte o registro usando o nome completo do seu perfil.'
          : 'Situação atual: ' + (statusLabels[currentStatus] || currentStatus) + '. ' + CREF_VERIFICATION_GUIDE.reviewer}
      </Body>
      {!automatic && <Button
        title={
          showStates
            ? 'Ocultar estados da conferência'
            : 'Entender estados do CREF'
        }
        secondary
        onPress={() => setShowStates(!showStates)}
      />}
      {!automatic && showStates &&
        CREF_VERIFICATION_GUIDE.states.map((state) => (
          <Body key={state.status} muted>
            {state.label}: {state.meaning}
          </Body>
        ))}
      <RemoteState remote={remote} />
      {remote.data?.verifications.map((item) => (
        <Panel key={item.id}>
          <Body>
            {item.cref}
            {item.qualification ? ` · ${item.qualification}` : ''} |{' '}
            {statusLabels[item.status] || item.status}
          </Body>
          <Body>{item.reason || 'Aguardando análise.'}</Body>
          {item.expiresAt && <Body>Validade: {item.expiresAt}</Body>}
          {item.documentId && (
            <VerificationDocument
              coachId={user.id}
              documentId={item.documentId}
            />
          )}
        </Panel>
      ))}
      {action.error && <Notice message={action.error} error />}
      {action.notice && <Notice message={action.notice} />}
      {automatic && currentStatus !== 'approved' && currentStatus !== 'suspended' && (
        <>
          <Field label="CREF" value={cref} onChange={setCref} hint="Ex.: 012345-G/SC" />
          <Button
            title="Consultar CREF"
            disabled={action.busy || cref.trim().length < 4}
            onPress={() => void action.run(async () => {
              await api('/verifications', 'POST', { cref: cref.trim() })
              await remote.reload()
              await onChange()
            }, 'CREF confirmado na consulta ao CONFEF.')}
          />
        </>
      )}
      {!automatic && currentStatus !== 'approved' && (
        <>
          <Field
            label="CREF"
            value={cref}
            onChange={setCref}
            hint="Ex.: 012345-G/SC. Usado apenas para conferência manual pelo administrador."
          />
          <Choices
            label="Formação profissional (opcional)"
            options={qualificationOptions}
            selected={[qualification]}
            onChange={(values) => setQualification(values[0] ?? '')}
          />
          <Field
            label="Evidência profissional"
            value={evidence}
            onChange={setEvidence}
            multiline
            hint="Mínimo de 10 caracteres. Informe dados profissionais para conferência."
          />
          <Button
            title={
              document
                ? `Documento: ${document.name}`
                : 'Selecionar comprovante privado'
            }
            secondary
            disabled={action.busy}
            onPress={() =>
              void action.run(async () => {
                const selection = await DocumentPicker.getDocumentAsync({
                  type: [
                    'image/jpeg',
                    'image/png',
                    'image/webp',
                    'application/pdf',
                  ],
                  copyToCacheDirectory: true,
                  multiple: false,
                })
                if (!selection.canceled) {
                  setDocument(selection.assets[0])
                  setDocumentId(null)
                }
              })
            }
          />
          <Button
            title={pending ? 'Análise em andamento' : 'Enviar para análise'}
            disabled={
              action.busy ||
              pending ||
              cref.trim().length < 4 ||
              (!document && evidence.trim().length < 10)
            }
            onPress={() =>
              void action.run(async () => {
                let id = documentId
                if (document && !id) {
                  id = (await upload(document, 'verification', user.id)).media
                    .id
                  setDocumentId(id)
                }
                await api('/verifications', 'POST', {
                  cref: cref.trim(),
                  ...(qualification ? { qualification } : {}),
                  evidence: evidence.trim(),
                  ...(id ? { documentId: id } : {}),
                })
                await remote.reload()
                await onChange()
              }, 'Credenciais enviadas para conferência manual.')
            }
          />
        </>
      )}
    </Panel>
  )
}
