import {
  COMPANY_ONBOARDING_ROUTES,
  COMPANY_REQUIRED_ROUTE_PREFIXES,
  ROUTES,
} from '~/config/routes'

function normalizePath(path: string): string {
  if (path.length > 1 && path.endsWith('/')) {
    return path.slice(0, -1)
  }
  return path
}

export function isCompanyRequiredRoute(path: string): boolean {
  const normalized = normalizePath(path)
  return COMPANY_REQUIRED_ROUTE_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  )
}

export function isCompanyOnboardingRoute(path: string): boolean {
  const normalized = normalizePath(path)
  return COMPANY_ONBOARDING_ROUTES.includes(
    normalized as (typeof COMPANY_ONBOARDING_ROUTES)[number],
  )
}

export function sanitizeCompanyReturnPath(path: string | null | undefined): string | null {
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
  if (!isCompanyRequiredRoute(normalized) || isCompanyOnboardingRoute(normalized)) {
    return null
  }

  return normalized
}

export function resolveCompanyRedirect(
  path: string,
  hasCompany: boolean,
  onboardingPath: string,
  dashboardPath: string,
  requestedReturnPath?: string | null,
): string | null {
  if (!hasCompany && isCompanyRequiredRoute(path) && !isCompanyOnboardingRoute(path)) {
    return onboardingPath
  }

  if (hasCompany && isCompanyOnboardingRoute(path)) {
    return sanitizeCompanyReturnPath(requestedReturnPath) ?? dashboardPath
  }

  return null
}

export function buildOnboardingUrl(returnPath: string | null | undefined): string {
  const safePath = sanitizeCompanyReturnPath(returnPath)
  if (!safePath) {
    return ROUTES.COMPANY_ONBOARDING
  }

  return `${ROUTES.COMPANY_ONBOARDING}?redirect=${encodeURIComponent(safePath)}`
}
