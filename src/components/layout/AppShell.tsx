import {
  LayoutDashboard,
  Users,
  Dumbbell,
  CircleUserRound,
  Search,
  MessageSquare,
  CalendarDays,
  CreditCard,
  Star,
  Bell,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  X,
  LogOut,
  Menu,
} from 'lucide-react'
import { type ReactNode, useState, useEffect, useRef } from 'react'
import type { Role } from '../../../shared/contracts'
import { useAuth } from '../../context/AuthContext'
import { useLocation, NavLink } from 'react-router-dom'
import { Logo } from '../Logo'
import { ProfilePreview } from './ProfilePreview'
import { CookiePreferencesManager } from '../privacy/CookiePreferences'
import { openCookiePreferencesDialog } from '../../services/cookiePreferences'

const coachItems = [
  { to: '/treinador', label: 'Visão geral', icon: LayoutDashboard },
  { to: '/treinador/alunos', label: 'Alunos e solicitações', icon: Users },
  { to: '/treinador/treinos', label: 'Treinos', icon: Dumbbell },
  {
    to: '/treinador/perfil',
    label: 'Perfil profissional',
    icon: CircleUserRound,
  },
]

const athleteItems = [
  { to: '/atleta', label: 'Início', icon: LayoutDashboard },
  { to: '/atleta/descobrir', label: 'Descobrir', icon: Search },
  { to: '/atleta/treino', label: 'Meu treino', icon: Dumbbell },
  { to: '/atleta/perfil', label: 'Perfil', icon: CircleUserRound },
]

function expansionItems(root: string) {
  return [
    { to: root + '/mensagens', label: 'Mensagens', icon: MessageSquare },
    {
      to: root + (root === '/treinador' ? '/consultorias' : '/agenda'),
      label: 'Agenda e consultorias',
      icon: CalendarDays,
    },
    { to: root + '/financeiro', label: 'Financeiro', icon: CreditCard },
    { to: root + '/avaliacoes', label: 'Avaliações', icon: Star },
    { to: root + '/notificacoes', label: 'Notificações', icon: Bell },
    { to: root + '/privacidade', label: 'Privacidade', icon: Shield },
  ]
}

export function AppShell({
  children,
  role,
}: {
  children: ReactNode
  role: Role
}) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 900,
  )
  const [error, setError] = useState('')
  const sidebarRef = useRef<HTMLElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const mainRef = useRef<HTMLElement | null>(null)
  const focusDestination = useRef<string | null>(null)

  const items =
    role === 'admin'
      ? [
          {
            to: '/admin',
            label: 'Verificações profissionais',
            icon: ShieldCheck,
          },
          {
            to: '/admin/avaliacoes',
            label: 'Moderação de avaliações',
            icon: Star,
          },
          {
            to: '/admin/financeiro',
            label: 'Regras financeiras',
            icon: CreditCard,
          },
          {
            to: '/admin/privacidade',
            label: 'Pedidos de privacidade',
            icon: Shield,
          },
          { to: '/admin/notificacoes', label: 'Notificações', icon: Bell },
        ]
      : role === 'coach'
        ? [...coachItems, ...expansionItems('/treinador')]
        : [
            ...athleteItems,
            { to: '/atleta/conexoes', label: 'Minhas conexões', icon: Users },
            ...expansionItems('/atleta'),
          ]

  const currentLabel =
    items.find((i) => i.to === location.pathname)?.label ||
    (location.pathname === '/treinador/agenda'
      ? 'Agenda e consultorias'
      : 'LinkAtletas')

  useEffect(() => {
    document.title =
      currentLabel === 'LinkAtletas'
        ? 'LinkAtletas'
        : `${currentLabel} — LinkAtletas`
  }, [currentLabel])

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= 900
      setIsMobile(mobile)
      if (!mobile) setOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    if (open || focusDestination.current !== location.pathname) return
    focusDestination.current = null
    mainRef.current?.focus()
  }, [location.pathname, open])

  function closeDrawer(restoreFocus = false) {
    setOpen(false)
    if (restoreFocus) {
      window.setTimeout(() => menuButtonRef.current?.focus(), 0)
    }
  }

  useEffect(() => {
    if (!open) return
    if (window.innerWidth <= 900) {
      closeButtonRef.current?.focus()
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeDrawer(true)
        return
      }
      if (e.key !== 'Tab' || window.innerWidth > 900 || !sidebarRef.current) {
        return
      }
      const focusable = Array.from(
        sidebarRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  async function exit() {
    setError('')
    try {
      await logout()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao sair.')
    }
  }
  const initials =
    user?.name
      .split(' ')
      .slice(0, 2)
      .map((n) => n[0])
      .join('') || 'LA'
  const modalDrawerOpen = open && isMobile
  const isDashboard = location.pathname === '/atleta' || location.pathname === '/treinador'
  return (
    <div
      className={`app-shell app-shell--${role === 'athlete' ? 'athlete' : 'coach'} miguel-shell${isDashboard ? ' miguel-shell--dashboard' : ''}`}
    >
      <a className="skip-link" href="#main-content">
        Pular para o conteúdo principal
      </a>
      <aside
        ref={sidebarRef}
        id="application-sidebar"
        role={modalDrawerOpen ? 'dialog' : undefined}
        aria-modal={modalDrawerOpen ? true : undefined}
        aria-label={modalDrawerOpen ? 'Menu de navegação' : undefined}
        className={`sidebar ${open ? 'sidebar--open' : ''}`}
      >
        <div className="sidebar__top">
          <Logo light />
          <button
            ref={closeButtonRef}
            type="button"
            className="icon-button sidebar__close"
            aria-label="Fechar menu"
            onClick={() => closeDrawer(true)}
          >
            <X />
          </button>
        </div>
        <div className="sidebar__role">
          Área{' '}
          {role === 'admin'
            ? 'administrativa'
            : role === 'coach'
              ? 'do treinador'
              : 'do atleta'}
        </div>
        <nav className="sidebar__nav" aria-label="Navegação principal">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={(event) => {
                if (!open || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
                focusDestination.current = to
                setOpen(false)
              }}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'nav-item--active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          className="nav-item sidebar__cookie-btn"
          onClick={() => {
            setOpen(false)
            openCookiePreferencesDialog()
          }}
        >
          <SlidersHorizontal size={18} />
          <span>Preferências de cookies</span>
        </button>
        <div className="sidebar__user">
          <span className="live-avatar" aria-hidden="true">
            {initials}
          </span>
          <div>
            <strong>{user?.name}</strong>
            <span>
              {role === 'admin'
                ? 'Administrador'
                : role === 'coach'
                  ? 'Treinador'
                  : 'Atleta'}
            </span>
          </div>
          <button type="button" onClick={exit} title="Sair" aria-label="Sair">
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      {open && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Fechar menu"
          onClick={() => closeDrawer(true)}
        />
      )}
      <div className="app-main" inert={modalDrawerOpen ? true : undefined}>
        <header className="app-header">
          <button
            ref={menuButtonRef}
            type="button"
            className="icon-button app-header__menu"
            aria-label="Abrir menu"
            aria-expanded={open}
            aria-controls="application-sidebar"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
          <div>
            <span className="app-header__kicker">Conecte. Treine. Evolua.</span>
            <h1>{currentLabel}</h1>
          </div>
          {role === 'admin' ? (
            <div className="miguel-user">
              <span className="live-header-name">{user?.name}</span>
              <span className="live-avatar" aria-hidden="true">{initials}</span>
            </div>
          ) : (
            <ProfilePreview key={location.pathname} name={user?.name} initials={initials}
              profilePath={role === 'coach' ? '/treinador/perfil' : '/atleta/perfil'} />
          )}
        </header>
        <main ref={mainRef} id="main-content" tabIndex={-1} className="app-content">
          {error && (
            <div role="alert" className="form-error">
              {error}
            </div>
          )}
          {children}
        </main>
      </div>
      {role === 'athlete' && (
        <nav
          className="bottom-nav"
          aria-label="Navegação mobile"
          inert={modalDrawerOpen ? true : undefined}
        >
          {athleteItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      )}
      <CookiePreferencesManager showBanner={false} />
    </div>
  )
}
