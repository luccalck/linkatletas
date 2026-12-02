import type { AppUser, Role } from '../../shared/contracts'
import {
  createContext,
  type ReactNode,
  useState,
  useRef,
  useEffect,
  useContext,
} from 'react'
import { api, AUTH_SESSION_EXPIRED, json } from '../services/api'
import { clearGoogleCalendarSession } from '../services/googleCalendar'
import { TERMS_OF_SERVICE_DOCUMENT } from '../../shared/legal'

interface AuthContextValue {
  user: AppUser | null
  loading: boolean
  error: string
  crefLookupRequired: boolean
  login: (email: string, password: string, role?: Role) => Promise<AppUser>
  register: (
    name: string,
    email: string,
    password: string,
    role: 'athlete' | 'coach',
    termsAccepted: boolean,
    cref?: string,
  ) => Promise<AppUser>
  logout: () => Promise<void>
  accountClosed: boolean
  closeAccountSession: () => void
  refresh: () => Promise<void>
  updateName: (name: string) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)
const sessionChangeKey = 'la_session_changed'

function signalSessionChange() {
  try {
    localStorage.setItem(sessionChangeKey, crypto.randomUUID())
  } catch {}
}

export const homeFor = (role: Role) =>
  role === 'admin' ? '/admin' : role === 'coach' ? '/treinador' : '/atleta'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [accountClosed, setAccountClosed] = useState(false)
  const [crefLookupRequired, setCrefLookupRequired] = useState(false)
  const currentUser = useRef<string | null>(null)
  const sessionRevision = useRef(0)
  function setSession(next: AppUser | null) {
    if (currentUser.current !== next?.id && currentUser.current !== null) {
      clearGoogleCalendarSession()
      if (!next) signalSessionChange()
    }
    currentUser.current = next?.id ?? null
    if (next) setAccountClosed(false)
    setUser(next)
  }
  async function refresh() {
    const revision = ++sessionRevision.current
    setLoading(true)
    setError('')
    try {
      const data = await api<{ user: AppUser | null; crefLookupRequired?: boolean }>('/auth/session')
      if (revision === sessionRevision.current) {
        setSession(data.user)
        setCrefLookupRequired(data.crefLookupRequired === true)
      }
    } catch (e) {
      if (revision === sessionRevision.current)
        setError(e instanceof Error ? e.message : 'Falha ao recuperar sessão.')
    } finally {
      if (revision === sessionRevision.current) setLoading(false)
    }
  }
  function endSession() {
    sessionRevision.current += 1
    setSession(null)
    setLoading(false)
    setError('')
  }
  function closeAccountSession() {
    setAccountClosed(true)
    endSession()
  }
  useEffect(() => {
    try {
      localStorage.removeItem('linkatletas.session')
    } catch {}
    void refresh()
    const onStorage = (event: StorageEvent) => {
      if (event.key !== sessionChangeKey) return
      clearGoogleCalendarSession()
      void refresh()
    }
    window.addEventListener(AUTH_SESSION_EXPIRED, endSession)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(AUTH_SESSION_EXPIRED, endSession)
      window.removeEventListener('storage', onStorage)
    }
  }, [])
  async function login(email: string, password: string) {
    const data = await api<{ user: AppUser }>(
      '/auth/login',
      json('POST', { email, password }),
    )
    sessionRevision.current += 1
    setSession(data.user)
    signalSessionChange()
    setLoading(false)
    setError('')
    return data.user
  }
  async function register(
    name: string,
    email: string,
    password: string,
    role: 'athlete' | 'coach',
    termsAccepted: boolean,
    cref?: string,
  ) {
    const data = await api<{ user: AppUser }>(
      '/auth/register',
      json('POST', {
        name, email, password, role, termsAccepted,
        termsVersion: TERMS_OF_SERVICE_DOCUMENT.version,
        ...(role === 'coach' && cref ? { cref } : {}),
      }),
    )
    sessionRevision.current += 1
    setSession(data.user)
    signalSessionChange()
    setLoading(false)
    setError('')
    return data.user
  }
  async function logout() {
    clearGoogleCalendarSession()
    await api('/auth/logout', json('POST', {}))
    endSession()
  }
  function updateName(name: string) {
    setUser((current) => (current ? { ...current, name } : null))
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        crefLookupRequired,
        login,
        register,
        logout,
        accountClosed,
        closeAccountSession,
        refresh,
        updateName,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('AuthProvider ausente')
  return value
}
