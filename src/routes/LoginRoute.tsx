import { useAuth, homeFor } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'
import { LoginPage } from '../pages/auth/LoginPage'

export function LoginRoute() {
  const { user, loading } = useAuth()
  if (loading)
    return (
      <main id="main-content" className="live-state" role="status">
        Verificando sua sessão…
      </main>
    )
  return user ? <Navigate to={homeFor(user.role)} replace /> : <LoginPage />
}
