import { useEffect, type ReactNode } from 'react'
import { AccessDenied } from '../components/AccessDenied'
import { LoadingScreen } from '../components/LoadingScreen'
import { useAuth } from './AuthContext'

interface ProtectedRouteProps {
  children: ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isLoading, isAuthenticated, isAdmin, authError, login } = useAuth()

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !authError) {
      void login()
    }
  }, [authError, isAuthenticated, isLoading, login])

  if (isLoading) {
    return <LoadingScreen message="Verifying admin session with Keycloak..." />
  }

  if (authError) {
    return (
      <div className="fullscreen-state">
        <div className="state-card">
          <h1>Authentication Error</h1>
          <p className="muted-text">{authError}</p>
          <p className="muted-text">
            Verify that the Keycloak client <code>estore-admin</code> allows{' '}
            <code>{window.location.origin}/*</code> as a valid redirect URI and
            web origin.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void login()}
          >
            Retry Keycloak Login
          </button>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoadingScreen message="Redirecting to Keycloak login..." />
  }

  if (!isAdmin) {
    return <AccessDenied />
  }

  return <>{children}</>
}
