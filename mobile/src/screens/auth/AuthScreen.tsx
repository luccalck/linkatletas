import { useEffect, useState } from 'react'
import { CREF_LOOKUP_NOTICE } from '../../../../shared/cref'
import type { AppUser } from '../../../../shared/contracts'
import { ACADEMIC_IDENTIFICATION } from '../../../../shared/legal'
import { api, authenticate } from '../../services/api'
import { useAction } from '../../hooks/useAction'
import { LegalDocumentsViewer } from '../../components/LegalDocumentsViewer'
import {
  Body,
  Button,
  Choices,
  Field,
  Heading,
  Notice,
  Panel,
  Row,
} from '../../components/ui'

export function AuthScreen({
  onAuthenticated,
  notice,
}: {
  onAuthenticated: (user: AppUser) => void
  notice: string
}) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(
    'login',
  )
  const [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [name, setName] = useState(''),
    [cref, setCref] = useState(''),
    [token, setToken] = useState(''),
    [termsAccepted, setTermsAccepted] = useState(false),
    [showLegal, setShowLegal] = useState(false)
  const action = useAction()
  const [role, setRole] = useState<'athlete' | 'coach'>('athlete')

  const [crefLookupRequired, setCrefLookupRequired] = useState<boolean | null>(null)
  const [crefConfigError, setCrefConfigError] = useState(false)
  const [crefConfigAttempt, setCrefConfigAttempt] = useState(0)
  const coachRegistration = mode === 'register' && role === 'coach'

  useEffect(() => {
    if (!coachRegistration) {
      setCrefLookupRequired(null)
      return
    }
    setCrefConfigError(false)
    let active = true
    void api<{ crefLookupRequired?: boolean }>('/auth/session')
      .then((data) => { if (active) setCrefLookupRequired(data.crefLookupRequired === true) })
      .catch(() => { if (active) setCrefConfigError(true) })
    return () => { active = false }
  }, [coachRegistration, crefConfigAttempt])

  const changeMode = (next: 'login' | 'register' | 'forgot' | 'reset') => {
    setMode(next)
    setTermsAccepted(false)
  }

  const submit = () =>
    action.run(
      async () => {
        if (mode === 'forgot') {
          await api('/auth/native/forgot-password', 'POST', { email })
          return
        }
        if (mode === 'reset') {
          await api('/auth/native/reset-password', 'POST', {
            token: token.trim(),
            password,
          })
          setPassword('')
          changeMode('login')
          return
        }
        if (mode === 'register' && !termsAccepted) {
          throw new Error('Aceite os Termos de Serviço para criar a conta.')
        }
        onAuthenticated(
          await authenticate(
            email.trim(),
            password,
            mode === 'register' ? name.trim() : undefined,
            role,
            termsAccepted,
            coachRegistration && crefLookupRequired ? cref.trim() : undefined,
          ),
        )
      },
      mode === 'forgot'
        ? 'Se a conta existir, as instruções serão enviadas. Abra o link recebido ou use o token em Redefinir senha.'
        : mode === 'reset'
          ? 'Senha atualizada. Entre com sua nova senha.'
          : '',
    )
  return (
    <>
      <Heading>
        {mode === 'login'
          ? 'Bom ter você aqui'
          : mode === 'register'
            ? 'Comece seu acompanhamento'
            : mode === 'forgot'
              ? 'Recuperar acesso'
              : 'Redefinir senha'}
      </Heading>
      <Body muted>
        {mode === 'register'
          ? 'Usamos seu nome e e-mail apenas para autenticação e avisos essenciais da conta. Consentimentos opcionais (saúde, vídeos e comunicações) ficam desativados até escolha própria na aba Privacidade.'
          : mode === 'forgot'
            ? 'O e-mail informado é usado exclusivamente para localizar a conta ativa e enviar um link único válido por 30 minutos.'
            : 'Entre com sua conta de atleta, treinador ou administrador.'}
      </Body>
      {notice && <Notice message={notice} />}
      {action.error && <Notice message={action.error} error />}
      {action.notice && <Notice message={action.notice} />}
      <Panel>
        {mode === 'register' && (
          <>
            <Field label="Nome" value={name} onChange={setName} />
            <Choices
              label="Tipo de conta"
              options={[
                { id: 'athlete', label: 'Atleta' },
                { id: 'coach', label: 'Treinador' },
              ]}
              selected={[role]}
              onChange={(values) => setRole(values[0] as 'athlete' | 'coach')}
            />
            {coachRegistration && crefConfigError && (
              <>
                <Notice message="Falha ao consultar a configuracao do cadastro." error />
                <Button
                  title="Tentar novamente"
                  onPress={() => {
                    setCrefConfigError(false)
                    setCrefConfigAttempt((attempt) => attempt + 1)
                  }}
                />
              </>
            )}
            {coachRegistration && crefLookupRequired && (
              <Field
                label="CREF profissional"
                value={cref}
                onChange={setCref}
                hint={`Exemplo: 123456-G/SP. ${CREF_LOOKUP_NOTICE}`}
              />
            )}
          </>
        )}
        {mode !== 'reset' && (
          <Field label="E-mail" value={email} onChange={setEmail} email />
        )}
        {mode === 'reset' && (
          <Field
            label="Token do link de recuperação"
            secure
            value={token}
            onChange={setToken}
            hint="Copie o valor após token= no link recebido por e-mail."
          />
        )}
        {mode !== 'forgot' && (
          <Field
            label={mode === 'reset' ? 'Nova senha' : 'Senha'}
            value={password}
            onChange={setPassword}
            secure
            hint={
              mode === 'register' || mode === 'reset'
                ? 'Pelo menos 8 caracteres.'
                : undefined
            }
          />
        )}
        {mode === 'register' && (
          <>
            <Choices
              label="Aceite contratual"
              multiple
              options={[
                {
                  id: 'terms',
                  label: 'Li e aceito os Termos de Serviço',
                },
              ]}
              selected={termsAccepted ? ['terms'] : []}
              onChange={(values) =>
                setTermsAccepted(values.includes('terms'))
              }
            />
            <Body muted>
              Este aceite refere-se apenas às regras contratuais da plataforma e
              não concede autorização para dados de saúde, vídeos de performance
              ou comunicações opcionais.
            </Body>
          </>
        )}
        <Button
          title={
            action.busy
              ? 'Aguarde…'
              : mode === 'login'
                ? 'Entrar'
                : mode === 'register'
                  ? 'Criar conta'
                  : mode === 'forgot'
                    ? 'Enviar instruções'
                    : 'Atualizar senha'
          }
          disabled={
            action.busy || (mode === 'register' && !termsAccepted) ||
            (coachRegistration && (crefLookupRequired === null || (crefLookupRequired && !cref.trim())))
          }
          onPress={() => void submit()}
        />
      </Panel>
      <Row>
        <Button
          title={mode === 'register' ? 'Já tenho conta' : 'Criar conta'}
          secondary
          onPress={() => changeMode(mode === 'register' ? 'login' : 'register')}
        />
        <Button
          title={
            mode === 'forgot' ? 'Voltar para entrar' : 'Esqueci minha senha'
          }
          secondary
          onPress={() => changeMode(mode === 'forgot' ? 'login' : 'forgot')}
        />
        <Button
          title="Redefinir senha"
          secondary
          onPress={() => changeMode('reset')}
        />
      </Row>
      <Panel>
        <Body muted>
          {ACADEMIC_IDENTIFICATION.projectName} ·{' '}
          {ACADEMIC_IDENTIFICATION.institution} ·{' '}
          {ACADEMIC_IDENTIFICATION.demand}. Demonstração acadêmica sem cobrança
          real.
        </Body>
        <Button
          title={
            showLegal
              ? 'Ocultar Termos e Privacidade'
              : 'Ler Termos e Privacidade'
          }
          secondary
          onPress={() => setShowLegal(!showLegal)}
        />
        {showLegal && <LegalDocumentsViewer />}
      </Panel>
    </>
  )
}
