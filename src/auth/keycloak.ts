import Keycloak from 'keycloak-js'

const RAW_KEYCLOAK_URL =
  import.meta.env.VITE_KEYCLOAK_URL ?? 'https://lemur-8.cloud-iam.com'
const KEYCLOAK_REALM =
  import.meta.env.VITE_KEYCLOAK_REALM ?? 'estore-keycloak-longchhor'
const KEYCLOAK_CLIENT_ID =
  import.meta.env.VITE_KEYCLOAK_CLIENT_ID ?? 'estore-admin'
const KEYCLOAK_AUDIENCE =
  import.meta.env.VITE_KEYCLOAK_AUDIENCE ?? 'estore-api'

/**
 * Cloud-IAM Keycloak serves realms under the `/auth` context path
 * (e.g. `https://lemur-8.cloud-iam.com/auth/realms/estore-keycloak-longchhor`).
 */
function normalizeKeycloakUrl(rawUrl: string): string {
  const trimmed = rawUrl.replace(/\/+$/, '')
  return trimmed.endsWith('/auth') ? trimmed : `${trimmed}/auth`
}

const KEYCLOAK_SERVER_URL = normalizeKeycloakUrl(RAW_KEYCLOAK_URL)

export const KEYCLOAK_CONFIG = {
  url: KEYCLOAK_SERVER_URL,
  realm: KEYCLOAK_REALM,
  clientId: KEYCLOAK_CLIENT_ID,
  audience: KEYCLOAK_AUDIENCE,
  issuer: `${KEYCLOAK_SERVER_URL}/realms/${KEYCLOAK_REALM}`,
} as const

export const keycloak = new Keycloak({
  url: KEYCLOAK_CONFIG.url,
  realm: KEYCLOAK_CONFIG.realm,
  clientId: KEYCLOAK_CONFIG.clientId,
})

let initPromise: Promise<boolean> | null = null
let refreshPromise: Promise<string | null> | null = null

/**
 * Initializes the singleton Keycloak instance once (safe under React StrictMode).
 * Automatically redirects unauthenticated users to the Keycloak login page via PKCE.
 */
export function initKeycloak(): Promise<boolean> {
  if (!initPromise) {
    initPromise = keycloak
      .init({
        onLoad: 'login-required',
        pkceMethod: 'S256',
        checkLoginIframe: false,
      })
      .catch((error: unknown) => {
        initPromise = null
        throw error
      })
  }
  return initPromise
}

/**
 * Refreshes the Keycloak access token when it has fewer than `minValidity` seconds left.
 * Pass `-1` to force an immediate refresh (e.g. after a 401 response).
 * Concurrent callers share the same in-flight refresh promise.
 */
export async function refreshKeycloakToken(
  minValidity = 30,
): Promise<string | null> {
  if (!keycloak.authenticated) {
    return null
  }

  if (!refreshPromise) {
    refreshPromise = keycloak
      .updateToken(minValidity)
      .then(() => keycloak.token ?? null)
      .finally(() => {
        refreshPromise = null
      })
  }

  return refreshPromise
}

export function loginWithKeycloak(): Promise<void> {
  return keycloak.login({
    redirectUri: window.location.href,
  })
}

export function logoutFromKeycloak(): Promise<void> {
  return keycloak.logout({
    redirectUri: window.location.origin,
  })
}
