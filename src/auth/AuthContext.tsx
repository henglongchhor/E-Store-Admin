import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  initKeycloak,
  keycloak,
  loginWithKeycloak,
  logoutFromKeycloak,
  refreshKeycloakToken,
} from './keycloak'
import {
  extractUserRoles,
  extractUsername,
  hasRequiredAudience,
  isAdminUser,
  type ExtendedTokenParsed,
} from './roleUtils'

export interface AuthContextValue {
  isLoading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  hasValidAudience: boolean
  token: string | null
  username: string
  email: string | undefined
  roles: string[]
  authError: string | null
  login: () => Promise<void>
  logout: () => Promise<void>
  refreshToken: (minValidity?: number) => Promise<string | null>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const TOKEN_REFRESH_INTERVAL_MS = 20_000

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [token, setToken] = useState<string | null>(null)
  const [tokenParsed, setTokenParsed] = useState<ExtendedTokenParsed | undefined>(
    undefined,
  )
  const [authError, setAuthError] = useState<string | null>(null)

  const syncFromKeycloak = useCallback(() => {
    setIsAuthenticated(Boolean(keycloak.authenticated))
    setToken(keycloak.token ?? null)
    setTokenParsed(keycloak.tokenParsed as ExtendedTokenParsed | undefined)
  }, [])

  const refreshToken = useCallback(
    async (minValidity = 30): Promise<string | null> => {
      try {
        const freshToken = await refreshKeycloakToken(minValidity)
        syncFromKeycloak()
        return freshToken
      } catch {
        setIsAuthenticated(false)
        setToken(null)
        setTokenParsed(undefined)
        return null
      }
    },
    [syncFromKeycloak],
  )

  useEffect(() => {
    let mounted = true

    keycloak.onAuthSuccess = () => {
      if (mounted) {
        syncFromKeycloak()
      }
    }

    keycloak.onAuthRefreshSuccess = () => {
      if (mounted) {
        syncFromKeycloak()
      }
    }

    keycloak.onAuthRefreshError = () => {
      if (mounted) {
        setIsAuthenticated(false)
        setToken(null)
        setTokenParsed(undefined)
      }
    }

    keycloak.onAuthLogout = () => {
      if (mounted) {
        setIsAuthenticated(false)
        setToken(null)
        setTokenParsed(undefined)
      }
    }

    keycloak.onTokenExpired = () => {
      void refreshToken(30).then((fresh) => {
        if (!fresh) {
          void loginWithKeycloak()
        }
      })
    }

    initKeycloak()
      .then((authenticated) => {
        if (!mounted) {
          return
        }
        if (authenticated) {
          syncFromKeycloak()
        }
        setAuthError(null)
      })
      .catch((error: unknown) => {
        if (!mounted) {
          return
        }
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to initialize Keycloak authentication.'
        setAuthError(message)
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false)
        }
      })

    return () => {
      mounted = false
    }
  }, [refreshToken, syncFromKeycloak])

  useEffect(() => {
    if (!isAuthenticated) {
      return
    }

    const intervalId = window.setInterval(() => {
      void refreshToken(30)
    }, TOKEN_REFRESH_INTERVAL_MS)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [isAuthenticated, refreshToken])

  const login = useCallback(() => loginWithKeycloak(), [])
  const logout = useCallback(() => logoutFromKeycloak(), [])

  const roles = useMemo(() => extractUserRoles(tokenParsed), [tokenParsed])
  const isAdmin = useMemo(() => isAdminUser(tokenParsed), [tokenParsed])
  const hasValidAudience = useMemo(
    () => hasRequiredAudience(tokenParsed),
    [tokenParsed],
  )
  const username = useMemo(() => extractUsername(tokenParsed), [tokenParsed])

  const value = useMemo<AuthContextValue>(
    () => ({
      isLoading,
      isAuthenticated,
      isAdmin,
      hasValidAudience,
      token,
      username,
      email: tokenParsed?.email,
      roles,
      authError,
      login,
      logout,
      refreshToken,
    }),
    [
      authError,
      hasValidAudience,
      isAdmin,
      isAuthenticated,
      isLoading,
      login,
      logout,
      refreshToken,
      roles,
      token,
      tokenParsed?.email,
      username,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
