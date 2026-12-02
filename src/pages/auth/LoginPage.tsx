import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth, homeFor } from '../../context/AuthContext'
import { Logo } from '../../components/Logo'
import { CREF_LOOKUP_NOTICE } from '../../../shared/cref'
import {
  CheckCircle2,
  ArrowLeft,
  UserRound,
  EyeOff,
  Eye,
  ArrowRight,
} from 'lucide-react'
import { CookiePreferencesManager } from '../../components/privacy/CookiePreferences'
import { openCookiePreferencesDialog } from '../../services/cookiePreferences'
import { Notice } from '../../components/ui/Feedback'

export function LoginPage() {
  const [params] = useSearchParams()
  const [registering, setRegistering] = useState(params.get('cadastro') === '1')
  const [role, setRole] = useState<'athlete' | 'coach'>(
    params.get('perfil') === 'treinador' ? 'coach' : 'athlete',
  )
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [cref, setCref] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const auth = useAuth()
  const requiresCref = registering && role === 'coach' && auth.crefLookupRequired
  const navigate = useNavigate()

  useEffect(() => {
    document.title = registering
      ? 'Criar cadastro — LinkAtletas'
      : 'Entrar — LinkAtletas'
  }, [registering])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (registering && !termsAccepted) {
      setError('Aceite os Termos de Serviço para criar sua conta.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const user = registering
        ? await auth.register(name, email, password, role, termsAccepted, requiresCref ? cref.trim() : undefined)
        : await auth.login(email, password)
      navigate(homeFor(user.role))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível entrar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Pular para o conteúdo principal
      </a>
      <div className="login-page login-page--miguel">
        <aside
          className="login-brand-panel"
          aria-label="Apresentação institucional"
        >
          <Link to="/" aria-label="Página inicial LinkAtletas">
            <Logo light />
          </Link>
          <div className="login-brand-panel__content">
            <span className="eyebrow">Conecte. Treine. Evolua.</span>
            <h2 className="login-brand-heading">
              Resultados melhores começam com a conexão certa.
            </h2>
            <p>
              Encontre orientação, organize seus treinos e acompanhe sua
              evolução em ambiente acadêmico transparente.
            </p>
            <ul>
              <li>
                <CheckCircle2 /> {auth.crefLookupRequired ? 'Consulta automatica de CREF' : 'Verificacao de registro profissional'}
              </li>
              <li>
                <CheckCircle2 /> Prescrição e execução de treinos
              </li>
              <li>
                <CheckCircle2 /> Privacidade por finalidade e exportação de dados
              </li>
            </ul>
          </div>
          <div className="login-brand-panel__quote">
            <p>Uma jornada de treino construída entre atleta e treinador.</p>
            <span>
              LinkAtletas · SENAI Félix Guisard · ADS · SAGA nº 12871
            </span>
          </div>
        </aside>
        <main id="main-content" tabIndex={-1} className="login-form-panel">
          <Link to="/" className="back-link">
            <ArrowLeft size={17} /> Voltar para o início
          </Link>
          <div className="login-mobile-logo">
            <Logo />
          </div>
          {auth.accountClosed && (
            <Notice
              success="Sua conta foi encerrada. A remoção dos arquivos privados pode continuar em segundo plano."
              focusResult
            />
          )}
          <form onSubmit={submit} className="login-form">
            <span className="login-form__icon" aria-hidden="true">
              <UserRound />
            </span>
            <h1>{registering ? 'Comece sua jornada' : 'Bem-vindo de volta'}</h1>
            <p>
              {registering
                ? 'Crie seu perfil e dê o próximo passo.'
                : 'Entre com o e-mail da sua conta.'}
            </p>
            {registering && (
              <>
                <div
                  className="role-switch"
                  role="group"
                  aria-label="Perfil da nova conta"
                >
                  <button
                    type="button"
                    aria-pressed={role === 'athlete'}
                    className={role === 'athlete' ? 'active' : ''}
                    onClick={() => setRole('athlete')}
                  >
                    Sou atleta
                  </button>
                  <button
                    type="button"
                    aria-pressed={role === 'coach'}
                    className={role === 'coach' ? 'active' : ''}
                    onClick={() => setRole('coach')}
                  >
                    Sou treinador
                  </button>
                </div>
                <label>
                  Nome completo
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    aria-invalid={Boolean(error) || undefined}
                    required
                  />
                </label>
              </>
            )}
            {requiresCref && (
              <label>
                CREF profissional
                <input
                  value={cref}
                  onChange={(event) => setCref(event.target.value)}
                  aria-describedby="register-cref-notice"
                  aria-invalid={Boolean(error) || undefined}
                  placeholder="123456-G/SP"
                  maxLength={50}
                  required
                />
                <small id="register-cref-notice">{CREF_LOOKUP_NOTICE}</small>
              </label>
            )}
            <label>
              E-mail
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                aria-invalid={Boolean(error) || undefined}
                required
              />
            </label>
            <label>
              Senha
              <div className="password-field">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={registering ? 8 : 1}
                  maxLength={128}
                  autoComplete={
                    registering ? 'new-password' : 'current-password'
                  }
                  aria-describedby={
                    registering ? 'register-purpose-hint' : undefined
                  }
                  aria-invalid={Boolean(error) || undefined}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {show ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>
            {registering && (
              <>
                <small id="register-purpose-hint" className="login-hint">
                  Usamos seu nome e e-mail apenas para autenticação e avisos
                  essenciais da conta (mínimo de 8 caracteres na senha).
                  {requiresCref && ' O CREF do treinador e consultado no cadastro.'}
                </small>
                <label className="exp-consent login-terms">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    required
                  />
                  <span>
                    <span>
                      Li e aceito os{' '}
                      <Link className="live-link" to="/termos">
                        Termos de Serviço
                      </Link>{' '}
                      e declaro ciência da{' '}
                      <Link className="live-link" to="/privacidade">
                        Política de Privacidade
                      </Link>
                      .
                    </span>
                    <small>
                      Consentimentos opcionais (saúde, vídeos de performance e
                      comunicações) não são incluídos neste aceite e permanecem
                      desativados até escolha própria na conta.
                    </small>
                  </span>
                </label>
              </>
            )}
            {!registering && (
              <Link className="live-link" to="/recuperar-senha">
                Esqueci minha senha
              </Link>
            )}
            {error && (
              <div role="alert" className="form-error">
                {error}
              </div>
            )}
            <button
              className="button button--accent button--large login-submit"
              disabled={loading}
            >
              {loading
                ? 'Aguarde…'
                : registering
                  ? 'Criar minha conta'
                  : 'Entrar na plataforma'}
              <ArrowRight size={18} />
            </button>
            <p className="signup-copy">
              {registering ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setRegistering(!registering)
                  setTermsAccepted(false)
                  setError('')
                }}
              >
                {registering ? 'Entrar' : 'Criar cadastro'}
              </button>
            </p>
            <div className="login-privacy">
              <span>SENAI Félix Guisard · ADS</span>
              <span aria-hidden="true">·</span>
              <Link className="live-link" to="/privacidade">
                Privacidade
              </Link>
              <span aria-hidden="true">·</span>
              <Link className="live-link" to="/termos">
                Termos
              </Link>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                className="inline-link-button"
                onClick={openCookiePreferencesDialog}
              >
                Cookies
              </button>
            </div>
          </form>
        </main>
      </div>
      <CookiePreferencesManager />
    </>
  )
}
