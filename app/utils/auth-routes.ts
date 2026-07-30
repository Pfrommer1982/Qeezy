import {
  GUEST_ONLY_ROUTES,
  PROTECTED_ROUTE_PREFIXES,
  PUBLIC_ROUTES,
  ROUTES,
} from '~/config/routes'

export function normalizePath(path: string): string {
  if (path.length > 1 && path.endsWith('/')) {
    return path.slice(0, -1)
  }
  return path
}

export function isProtectedRoute(path: string): boolean {
  const normalized = normalizePath(path)
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  )
}

export function isGuestOnlyRoute(path: string): boolean {
  const normalized = normalizePath(path)
  return GUEST_ONLY_ROUTES.includes(normalized as (typeof GUEST_ONLY_ROUTES)[number])
}

export function isPublicRoute(path: string): boolean {
  const normalized = normalizePath(path)
  return PUBLIC_ROUTES.includes(normalized as (typeof PUBLIC_ROUTES)[number])
}

export function sanitizeReturnPath(path: string | null | undefined): string | null {
  if (!path || typeof path !== 'string') {
    return null
  }

  const trimmed = path.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return null
  }

  if (trimmed.includes('://') || trimmed.includes('\\')) {
    return null
  }

  const normalized = normalizePath(trimmed.split('?')[0]?.split('#')[0] ?? trimmed)
  if (!normalized.startsWith('/')) {
    return null
  }

  if (isGuestOnlyRoute(normalized)) {
    return null
  }

  if (!isProtectedRoute(normalized)) {
    return null
  }

  return normalized
}

export function buildLoginUrl(returnPath: string | null | undefined): string {
  const safePath = sanitizeReturnPath(returnPath)
  if (!safePath) {
    return ROUTES.LOGIN
  }

  return `${ROUTES.LOGIN}?redirect=${encodeURIComponent(safePath)}`
}

export function resolveAuthRedirect(
  path: string,
  isAuthenticated: boolean,
  loginPath: string,
  dashboardPath: string,
  requestedReturnPath?: string | null,
): string | null {
  if (isAuthenticated && isGuestOnlyRoute(path)) {
    return sanitizeReturnPath(requestedReturnPath) ?? dashboardPath
  }

  if (!isAuthenticated && isProtectedRoute(path)) {
    return buildLoginUrl(path)
  }

  return null
}

export function resolvePostLoginPath(
  requestedReturnPath: string | null | undefined,
  dashboardPath: string,
): string {
  return sanitizeReturnPath(requestedReturnPath) ?? dashboardPath
}
