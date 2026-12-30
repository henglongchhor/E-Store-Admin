import { useAuth } from '../auth/AuthContext'

export function AccessDenied() {
  const { username, roles, logout } = useAuth()

  return (
    <div className="fullscreen-state">
      <div className="state-card state-card-danger">
        <span className="badge badge-danger">403 Forbidden</span>
        <h1>Access Denied</h1>
        <p className="muted-text">
          Signed in as <strong>{username}</strong>, but your account does not
          have the required <code>ADMIN</code> role to access E-Store Admin.
        </p>
        <div className="role-summary">
          <span className="muted-text">Detected roles:</span>{' '}
          {roles.length > 0 ? (
            <code>{roles.join(', ')}</code>
          ) : (
            <code>none</code>
          )}
        </div>
        <div className="state-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => void logout()}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}
