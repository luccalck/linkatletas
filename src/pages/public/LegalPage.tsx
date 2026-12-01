import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, ShieldCheck, FileText } from 'lucide-react'
import { Logo } from '../../components/Logo'
import { useAuth, homeFor } from '../../context/AuthContext'
import {
  ACADEMIC_IDENTIFICATION,
  PRIVACY_POLICY_DOCUMENT,
  TERMS_OF_SERVICE_DOCUMENT,
} from '../../../shared/legal'
import {
  CookiePreferencesInlinePanel,
  CookiePreferencesManager,
} from '../../components/privacy/CookiePreferences'
import { openCookiePreferencesDialog } from '../../services/cookiePreferences'

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const { user } = useAuth()
  const { hash } = useLocation()
  const doc =
    kind === 'privacy' ? PRIVACY_POLICY_DOCUMENT : TERMS_OF_SERVICE_DOCUMENT

  useEffect(() => {
    document.title = `${doc.title} — LinkAtletas`
    if (!hash) window.scrollTo(0, 0)
    else {
      const target = document.getElementById(hash.slice(1))
      target?.focus({ preventScroll: true })
      target?.scrollIntoView()
    }
  }, [doc.title, hash])

  return (
    <div className="legal-page">
      <a className="skip-link" href="#main-content">
        Pular para o conteúdo principal
      </a>
      <header className="legal-header">
        <div className="container legal-header__inner">
          <Link to="/" aria-label="Página inicial LinkAtletas">
            <Logo />
          </Link>
          <nav className="legal-header__nav" aria-label="Documentos legais">
            <Link
              to="/privacidade"
              aria-current={kind === 'privacy' ? 'page' : undefined}
            >
              Política de Privacidade
            </Link>
            <Link
              to="/termos"
              aria-current={kind === 'terms' ? 'page' : undefined}
            >
              Termos de Serviço
            </Link>
            {user ? (
              <Link className="button button--dark" to={homeFor(user.role)}>
                Voltar à minha área
              </Link>
            ) : (
              <Link className="button button--dark" to="/login">
                Entrar ou criar conta
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="container legal-main">
        <Link className="live-link" to="/">
          <ArrowLeft size={16} /> Voltar para a página inicial
        </Link>

        <section className="live-panel legal-hero">
          <span className="eyebrow">
            Versão {doc.version} · Atualizado em {doc.updatedAt}
          </span>
          <h1>
            {kind === 'privacy' ? (
              <ShieldCheck size={28} />
            ) : (
              <FileText size={28} />
            )}{' '}
            {doc.title}
          </h1>
          <p>{doc.summary}</p>
          <nav className="legal-toc" aria-label="Sumário das seções">
            {doc.sections.map((section) => (
              <a key={section.id} className="live-link" href={`#${section.id}`}>
                {section.title}
              </a>
            ))}
          </nav>
        </section>

        <div className="live-stack">
          {doc.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              tabIndex={-1}
              aria-labelledby={section.id + '-heading'}
              className="live-panel legal-section"
            >
              <h2 id={section.id + '-heading'}>{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.items && (
                <ul className="legal-list">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {kind === 'privacy' && <CookiePreferencesInlinePanel />}

          <section className="live-panel legal-section" id="responsavel-academico">
            <h2>Identificação acadêmica e definições institucionais</h2>
            <p>
              <strong>Projeto:</strong> {ACADEMIC_IDENTIFICATION.projectName} —{' '}
              {ACADEMIC_IDENTIFICATION.nature}.
            </p>
            <p>
              <strong>Instituição e demanda:</strong>{' '}
              {ACADEMIC_IDENTIFICATION.institution} ·{' '}
              {ACADEMIC_IDENTIFICATION.demand} · {ACADEMIC_IDENTIFICATION.team}.
            </p>
            <p>
              <strong>Situação comercial e empresarial:</strong>{' '}
              {ACADEMIC_IDENTIFICATION.commercialStatus}
            </p>
            <p>
              <strong>Exercer direitos agora:</strong> titulares com conta ativa
              podem gerenciar consentimentos, exportar cópia estruturada em JSON
              e solicitar o encerramento da conta em{' '}
              <Link
                className="live-link"
                to={
                  user
                    ? user.role === 'coach'
                      ? '/treinador/privacidade'
                      : user.role === 'admin'
                        ? '/admin/privacidade'
                        : '/atleta/privacidade'
                    : '/login'
                }
              >
                Privacidade na plataforma
              </Link>
              .
            </p>
            <h3>Definições pendentes de aprovação pela equipe para eventual uso externo</h3>
            <ul className="legal-list">
              {ACADEMIC_IDENTIFICATION.pendingTeamDefinitions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      <CookiePreferencesManager />

      <footer className="footer">
        <div className="container">
          <div className="footer__brand">
            <Logo light />
            <p>
              Plataforma acadêmica para conexão e acompanhamento esportivo entre
              atletas e treinadores.
            </p>
          </div>
          <div>
            <strong>Documentos</strong>
            <Link to="/privacidade">Política de Privacidade</Link>
            <Link to="/termos">Termos de Serviço</Link>
            <Link to="/termos#cancelamento-e-reembolso">
              Cancelamento e reembolso
            </Link>
            <button
              type="button"
              className="footer-link-button"
              onClick={openCookiePreferencesDialog}
            >
              Preferências de cookies
            </button>
          </div>
          <div>
            <strong>Acesso</strong>
            <Link to="/">Página inicial</Link>
            <Link to="/login">Entrar</Link>
            <Link to="/login?cadastro=1">Criar cadastro</Link>
          </div>
          <div>
            <strong>Identificação acadêmica</strong>
            <span>SENAI Félix Guisard · ADS</span>
            <span>Projeto Integrador II · Equipe LinkAtletas</span>
            <span>Demanda SAGA nº 12871 (Ivi-it)</span>
          </div>
        </div>
        <div className="footer__bottom container">
          <span>© 2026 LinkAtletas. Demonstração acadêmica sem cobrança real.</span>
          <span>LGPD · WCAG 2.2 AA · Transparência</span>
        </div>
      </footer>
    </div>
  )
}
