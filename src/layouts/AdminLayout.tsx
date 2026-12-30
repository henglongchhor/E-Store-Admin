import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { KEYCLOAK_CONFIG } from '../auth/keycloak'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/categories', label: 'Categories' },
  { to: '/products', label: 'Products' },
  { to: '/orders', label: 'Orders' },
]

export function AdminLayout() {
  const { username, email, hasValidAudience, logout } = useAuth()

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">ES</div>
          <div>
            <div className="brand-title">E-Store Admin</div>
            <div className="brand-subtitle">{KEYCLOAK_CONFIG.realm}</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? 'nav-link nav-link-active' : 'nav-link'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-name">{username}</div>
            {email && <div className="sidebar-user-email">{email}</div>}
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="topbar">
          <div className="topbar-title">Administration Console</div>
          <div className="topbar-actions">
            <div className="user-pill">
              <span className="badge badge-success">ADMIN</span>
              <span className="user-pill-name">{username}</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void logout()}
            >
              Logout
            </button>
          </div>
        </header>

        <main className="page-content">
          {!hasValidAudience && (
            <div className="alert alert-warning" role="alert">
              <div>
                <strong>Missing JWT audience ({KEYCLOAK_CONFIG.audience})</strong>
                <p>
                  Your access token does not include{' '}
                  <code>aud: &quot;{KEYCLOAK_CONFIG.audience}&quot;</code>. API
                  requests to <code>estore-api</code> may fail with 401/403
                  until the <code>estore-api-audience</code> mapper is added to
                  the <code>{KEYCLOAK_CONFIG.clientId}</code> client in
                  Keycloak.
                </p>
              </div>
            </div>
          )}

          <Outlet />
        </main>
      </div>
    </div>
  )
}
