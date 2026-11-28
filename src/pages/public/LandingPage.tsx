import {
  Target,
  ShieldCheck,
  Dumbbell,
  ArrowRight,
  X,
  Menu,
  Sparkles,
  Star,
  Check,
  ChevronDown,
  MessageSquare,
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../../components/Logo'
import { SPORTS } from '../../../shared/contracts'
import heroTraining from '../../assets/hero-training.svg'
import { CookiePreferencesManager } from '../../components/privacy/CookiePreferences'
import { openCookiePreferencesDialog } from '../../services/cookiePreferences'

const benefits = [
  {
    icon: Target,
    title: 'Matches que fazem sentido',
    text: 'Modalidade, objetivos, orçamento e disponibilidade cruzados de forma explicável para indicar profissionais compatíveis.',
  },
  {
    icon: ShieldCheck,
    title: 'Conferência documental de CREF',
    text: 'O perfil do treinador só aparece na busca após conferência manual do CREF e do comprovante privado pela administração.',
  },
  {
    icon: Dumbbell,
    title: 'Treino em um só lugar',
    text: 'Planejamento, vídeos privados sob consentimento, feedbacks e métricas organizados em uma experiência contínua.',
  },
]

export function LandingPage() {
  const [open, setOpen] = useState(false)
  const [faq, setFaq] = useState<number | null>(0)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const navRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    document.title = 'LinkAtletas — Conexão e acompanhamento esportivo'
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (!open) return
    const firstLink = navRef.current?.querySelector<HTMLElement>('a')
    firstLink?.focus()
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <div className="landing">
      <a className="skip-link" href="#main-content">
        Pular para o conteúdo principal
      </a>
      <header className="public-header">
        <Link to="/" aria-label="LinkAtletas — Página inicial">
          <Logo light />
        </Link>
        <nav
          ref={navRef}
          id="public-navigation"
          aria-label="Navegação institucional"
          className={open ? 'open' : ''}
        >
          <a href="#como-funciona" onClick={() => setOpen(false)}>
            Como funciona
          </a>
          <a href="#recursos" onClick={() => setOpen(false)}>
            Recursos
          </a>
          <a href="#seguranca" onClick={() => setOpen(false)}>
            Segurança
          </a>
          <a href="#perguntas" onClick={() => setOpen(false)}>
            Perguntas
          </a>
          <Link to="/privacidade" onClick={() => setOpen(false)}>
            Privacidade
          </Link>
          <Link to="/termos" onClick={() => setOpen(false)}>
            Termos
          </Link>
          <Link
            className="button button--ghost-light nav-mobile-login"
            to="/login"
            onClick={() => setOpen(false)}
          >
            Entrar
          </Link>
        </nav>
        <div className="public-header__actions">
          <Link className="header-login" to="/login">
            Entrar
          </Link>
          <Link className="button button--accent" to="/login">
            Começar agora <ArrowRight size={17} />
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            className="menu-toggle"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
            aria-controls="public-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="hero">
          <img className="hero__image" src={heroTraining} alt="" />
          <div className="hero__overlay" />
          <div className="hero__content container">
            <span className="hero__tag">
              <Sparkles size={14} /> Sua evolução encontra direção
            </span>
            <h1>
              O treinador certo.
              <br />
              <em>Seu próximo nível.</em>
            </h1>
            <p>
              Conectamos atletas a treinadores conferidos pela administração e
              reunimos toda a jornada de treino em uma plataforma acadêmica
              transparente e segura.
            </p>
            <div className="hero__buttons">
              <Link
                className="button button--accent button--large"
                to="/login?perfil=atleta"
              >
                Encontrar treinador <ArrowRight size={19} />
              </Link>
              <Link
                className="button button--glass button--large"
                to="/login?perfil=treinador"
              >
                Sou treinador
              </Link>
            </div>
            <div className="hero__trust">
              <div className="avatar-stack" aria-hidden="true">
                <i>MC</i>
                <i>RN</i>
                <i>BL</i>
              </div>
              <div>
                <span>
                  <Star size={13} fill="currentColor" /> Avaliações reais por
                  vínculo
                </span>
                <small>
                  Publicadas somente após período mínimo de acompanhamento ativo.
                </small>
              </div>
            </div>
          </div>
          <div className="hero__metric">
            <span>Exemplo de acompanhamento</span>
            <strong>92%</strong>
            <small>dados ilustrativos de conclusão</small>
            <div aria-hidden="true">
              <i style={{ height: '43%' }} />
              <i style={{ height: '65%' }} />
              <i style={{ height: '51%' }} />
              <i style={{ height: '78%' }} />
              <i style={{ height: '87%' }} />
              <i style={{ height: '94%' }} />
              <i className="current" style={{ height: '72%' }} />
            </div>
          </div>
        </section>

        <section className="proof-strip">
          <div className="container">
            <span>Projeto acadêmico SENAI Félix Guisard · ADS</span>
            <div>
              <b>{SPORTS.length}</b> modalidades
            </div>
            <div>
              <b>CREF</b> conferência manual interna
            </div>
            <div>
              <b>Online</b>, presencial ou híbrido
            </div>
            <div>
              <b>LGPD</b> consentimento por finalidade
            </div>
          </div>
        </section>

        <section className="section section--light" id="recursos">
          <div className="container">
            <div className="section-intro">
              <span className="eyebrow">Uma conexão completa</span>
              <h2>Do primeiro match à melhor performance.</h2>
              <p>
                Menos ferramentas desconectadas. Mais clareza para treinar,
                orientar e acompanhar o que realmente importa.
              </p>
            </div>
            <div className="benefit-grid">
              {benefits.map(({ icon: Icon, title, text }, index) => (
                <article className="benefit-card" key={title}>
                  <span className="benefit-card__number" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <div className="benefit-card__icon">
                    <Icon />
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <a href="#como-funciona">
                    Entenda como <ArrowRight size={15} />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section journey" id="como-funciona">
          <div className="container journey__grid">
            <div>
              <span className="eyebrow">Para atletas</span>
              <h2>Seu objetivo deixa de ser um plano distante.</h2>
              <p>
                Conte onde você está e aonde quer chegar. O LinkAtletas indica
                profissionais compatíveis e acompanha cada passo da sua rotina.
              </p>
              <ol className="steps">
                <li>
                  <b>01</b>
                  <div>
                    <strong>Crie seu perfil esportivo</strong>
                    <span>
                      Modalidade, nível, objetivo e rotina em poucos minutos.
                    </span>
                  </div>
                </li>
                <li>
                  <b>02</b>
                  <div>
                    <strong>Compare seus melhores matches</strong>
                    <span>
                      Veja compatibilidade explicável, avaliações verificadas por
                      vínculo e formato de atendimento.
                    </span>
                  </div>
                </li>
                <li>
                  <b>03</b>
                  <div>
                    <strong>Treine e evolua com clareza</strong>
                    <span>
                      Receba seu plano, registre execução e envie feedback com
                      privacidade.
                    </span>
                  </div>
                </li>
              </ol>
              <Link className="text-link" to="/login?perfil=atleta">
                Explorar como atleta <ArrowRight size={16} />
              </Link>
            </div>
            <div className="phone-scene">
              <p className="eyebrow">Prévia ilustrativa — dados fictícios</p>
              <div className="phone" aria-hidden="true">
                <div className="phone__top">
                  <span>9:41</span>
                  <i />
                </div>
                <div className="phone__head">
                  <div>
                    <small>Bom dia, Marina (fictício)</small>
                    <strong>Vamos evoluir?</strong>
                  </div>
                  <span>MC</span>
                </div>
                <div className="phone__streak">
                  <span>Sequência ilustrativa</span>
                  <strong>8 dias</strong>
                  <div>🔥</div>
                </div>
                <small className="phone__label">Treino demonstrativo</small>
                <div className="phone__workout">
                  <div className="phone__play">▶</div>
                  <div>
                    <strong>Intervalado 6 × 800 m</strong>
                    <span>52 min · Intensidade alta</span>
                  </div>
                </div>
                <div className="phone__coach">
                  <span>AM</span>
                  <div>
                    <small>Perfil demonstrativo</small>
                    <strong>André Martins</strong>
                    <i>“Ritmo consistente. Exemplo fictício de feedback.”</i>
                  </div>
                </div>
                <div className="phone__nav">
                  <i>⌂</i>
                  <i>⌕</i>
                  <i>◉</i>
                  <i>◇</i>
                </div>
              </div>
              <div className="float-card float-card--match" aria-hidden="true">
                <span>
                  <Check />
                </span>
                <div>
                  <small>Exemplo de match</small>
                  <strong>96% compatível</strong>
                </div>
              </div>
              <div className="float-card float-card--review" aria-hidden="true">
                <Star fill="currentColor" />
                <div>
                  <strong>Exemplo 4,9</strong>
                  <small>nota ilustrativa</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section coach-band">
          <div className="container coach-band__grid">
            <div className="coach-visual">
              <div className="coach-visual__panel">
                <div className="mini-top">
                  <span>Desempenho da equipe</span>
                  <b>Dados ilustrativos</b>
                </div>
                <div className="mini-stats">
                  <span>
                    <small>Alunos ativos (exemplo)</small>
                    <strong>
                      28 <i>+12%</i>
                    </strong>
                  </span>
                  <span>
                    <small>Adesão ilustrativa</small>
                    <strong>92%</strong>
                  </span>
                </div>
                <div className="mini-chart" aria-hidden="true">
                  <svg viewBox="0 0 400 130" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      d="M0 102 C40 95,45 76,83 82 S135 53,170 62 S220 33,255 48 S320 17,400 24"
                      fill="none"
                      stroke="#d7f266"
                      strokeWidth="4"
                    />
                    <path
                      d="M0 102 C40 95,45 76,83 82 S135 53,170 62 S220 33,255 48 S320 17,400 24 L400 130 L0 130Z"
                      fill="url(#g)"
                    />
                    <defs>
                      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                        <stop stopColor="#d7f266" stopOpacity=".35" />
                        <stop offset="1" stopColor="#d7f266" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <div className="mini-athletes">
                  <span aria-hidden="true">MC</span>
                  <span aria-hidden="true">RN</span>
                  <span aria-hidden="true">CR</span>
                  <div>
                    <strong>Marina concluiu o treino (exemplo)</strong>
                    <small>Prévia fictícia · 92% de aderência</small>
                  </div>
                </div>
              </div>
            </div>
            <div className="coach-band__copy">
              <span className="eyebrow">Para treinadores</span>
              <h2>
                Mais gestão.
                <br />
                Mais alunos.
                <br />
                <em>Menos operação.</em>
              </h2>
              <p>
                Centralize seus vínculos, prescreva treinos e acompanhe a
                execução dos atletas. Na demonstração acadêmica atual não há
                cobrança financeira real; cobranças externas dependem de
                homologação do provedor.
              </p>
              <ul>
                <li>
                  <Check /> Gestão de vínculos e solicitações de acompanhamento
                </li>
                <li>
                  <Check /> Prescrição estruturada de treinos e blocos
                </li>
                <li>
                  <Check /> Feedbacks privados, vídeos sob consentimento e chat
                </li>
                <li>
                  <Check /> Configuração de planos (modo acadêmico sem cobrança
                  na demonstração)
                </li>
              </ul>
              <Link className="button button--accent" to="/login?perfil=treinador">
                Conhecer painel do treinador <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>

        <section className="section security" id="seguranca">
          <div className="container">
            <div className="security__icon">
              <ShieldCheck />
            </div>
            <div>
              <span className="eyebrow">Confiança não é opcional</span>
              <h2>
                Proteção para quem treina.
                <br />
                Transparência para quem orienta.
              </h2>
            </div>
            <div className="security__items">
              <article>
                <strong>Conferência manual de CREF</strong>
                <p>
                  A administração do projeto revisa manualmente o comprovante
                  enviado antes de exibir o treinador na busca, sem vínculo ou
                  endosso oficial do Sistema CONFEF/CREFs.
                </p>
              </article>
              <article>
                <strong>Privacidade por finalidade (LGPD)</strong>
                <p>
                  Consentimentos granulares separados dos Termos, exportação em
                  JSON, isolamento de saúde e exclusão/anonimização na própria
                  conta.
                </p>
              </article>
              <article>
                <strong>Transparência financeira</strong>
                <p>
                  Demonstração em modo acadêmico sem cobrança real. Quando um
                  provedor externo é configurado, o checkout ocorre em ambiente
                  hospedado sem coleta de cartão na plataforma.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="section faq" id="perguntas">
          <div className="container faq__grid">
            <div>
              <span className="eyebrow">Perguntas frequentes</span>
              <h2>Antes de começar, vale saber.</h2>
              <p>
                O LinkAtletas foi desenhado para deixar regras, limites e
                direitos claros desde o primeiro acesso.
              </p>
            </div>
            <div>
              {[
                [
                  'Preciso ser atleta profissional?',
                  'Não. A plataforma atende desde iniciantes até praticantes avançados. A compatibilidade considera seu nível atual, modalidade, orçamento e objetivos.',
                ],
                [
                  'Como funciona a conferência do CREF?',
                  'O treinador envia o número do CREF e um comprovante privado (imagem ou PDF). O administrador do projeto realiza a conferência documental manual: pendente aguarda análise (oculto na busca), aprovado libera a descoberta dentro da validade e recusado exige nova comprovação com justificativa.',
                ],
                [
                  'Há cobrança real nesta demonstração?',
                  'Não. A demonstração opera em modo acadêmico sem cobrança financeira. Consulte os Termos de Serviço para entender o cancelamento e as regras aplicáveis caso um provedor de pagamento seja homologado.',
                ],
                [
                  'Como meus dados pessoais e de saúde são protegidos?',
                  'Dados de saúde e vídeos de performance são opcionais, cifrados em repouso e exigem consentimento separado. Você pode revogar autorizações, exportar seus dados em JSON ou encerrar sua conta na área de Privacidade.',
                ],
              ].map(([q, a], i) => (
                <article
                  className={`faq-item ${faq === i ? 'open' : ''}`}
                  key={q}
                >
                  <h3 className="faq-item__heading">
                    <button
                      type="button"
                      aria-expanded={faq === i}
                      aria-controls={`faq-answer-${i}`}
                      onClick={() => setFaq(faq === i ? null : i)}
                    >
                      <span>{q}</span>
                      <ChevronDown />
                    </button>
                  </h3>
                  <div
                    id={`faq-answer-${i}`}
                    hidden={faq !== i}
                    aria-hidden={faq !== i}
                  >
                    <p>{a}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="cta">
          <div className="container">
            <span className="eyebrow">Seu próximo passo começa agora</span>
            <h2>
              Uma conexão pode mudar
              <br />
              toda a sua trajetória.
            </h2>
            <p>
              Explore a demonstração acadêmica como atleta ou treinador com
              transparência sobre seus dados.
            </p>
            <div>
              <Link
                className="button button--accent button--large"
                to="/login?perfil=atleta"
              >
                Quero evoluir <ArrowRight size={18} />
              </Link>
              <Link
                className="button button--ghost-light button--large"
                to="/login?perfil=treinador"
              >
                Quero treinar atletas
              </Link>
            </div>
          </div>
        </section>
      </main>

      <CookiePreferencesManager />

      <footer className="footer">
        <div className="container">
          <div className="footer__brand">
            <Logo light />
            <p>
              Plataforma acadêmica de conexão e acompanhamento esportivo entre
              atletas e treinadores.
            </p>
          </div>
          <div>
            <strong>Plataforma</strong>
            <a href="#como-funciona">Como funciona</a>
            <a href="#recursos">Recursos</a>
            <Link to="/login">Entrar</Link>
          </div>
          <div>
            <strong>Transparência e LGPD</strong>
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
            <strong>Identificação acadêmica</strong>
            <span>SENAI Félix Guisard · ADS</span>
            <span>Projeto Integrador II · Equipe LinkAtletas</span>
            <span>Demanda SAGA nº 12871 (Ivi-it)</span>
          </div>
        </div>
        <div className="footer__bottom container">
          <span>
            © 2026 LinkAtletas. Demonstração acadêmica sem cobrança real.
          </span>
          <span>Feito para conectar movimento e propósito.</span>
        </div>
      </footer>
      <a
        className="faq-fab"
        href="#perguntas"
        aria-label="Perguntas frequentes"
        title="Perguntas frequentes"
      >
        <MessageSquare size={21} />
      </a>
    </div>
  )
}
