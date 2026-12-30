import type { KeycloakTokenParsed } from 'keycloak-js'
import { KEYCLOAK_CONFIG } from './keycloak'

export const ADMIN_ROLE = 'ADMIN'

export interface ExtendedTokenParsed extends Omit<KeycloakTokenParsed, 'aud'> {
  preferred_username?: string
  email?: string
  name?: string
  aud?: string | string[]
}

/**
 * Extracts all roles granted in `realm_access.roles` and
 * `resource_access[audience].roles` (default: `estore-api`).
 */
export function extractUserRoles(
  tokenParsed: ExtendedTokenParsed | undefined,
  audience = KEYCLOAK_CONFIG.audience,
): string[] {
  if (!tokenParsed) {
    return []
  }

  const realmRoles = tokenParsed.realm_access?.roles ?? []
  const resourceRoles = tokenParsed.resource_access?.[audience]?.roles ?? []

  return Array.from(new Set([...realmRoles, ...resourceRoles]))
}

export function hasRole(
  tokenParsed: ExtendedTokenParsed | undefined,
  requiredRole: string,
  audience = KEYCLOAK_CONFIG.audience,
): boolean {
  const roles = extractUserRoles(tokenParsed, audience)
  return roles.some((role) => role.toUpperCase() === requiredRole.toUpperCase())
}

export function isAdminUser(
  tokenParsed: ExtendedTokenParsed | undefined,
  audience = KEYCLOAK_CONFIG.audience,
): boolean {
  return hasRole(tokenParsed, ADMIN_ROLE, audience)
}

export function hasRequiredAudience(
  tokenParsed: ExtendedTokenParsed | undefined,
  audience = KEYCLOAK_CONFIG.audience,
): boolean {
  const aud = tokenParsed?.aud
  if (!aud) {
    return false
  }
  if (Array.isArray(aud)) {
    return aud.includes(audience)
  }
  return aud === audience
}

export function extractUsername(
  tokenParsed: ExtendedTokenParsed | undefined,
): string {
  return (
    tokenParsed?.preferred_username ??
    tokenParsed?.name ??
    tokenParsed?.email ??
    tokenParsed?.sub ??
    'Admin'
  )
}
