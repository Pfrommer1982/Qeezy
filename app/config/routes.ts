export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  UNAUTHORIZED: '/unauthorized',
  COMPANY_ONBOARDING: '/onboarding/company',
  COMPANY_SETTINGS: '/settings/company',
  CUSTOMERS: '/customers',
  PROJECTS: '/projects',
  INSPECTIONS: '/inspections',
} as const

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES]

export const GUEST_ONLY_ROUTES = [
  ROUTES.LOGIN,
  ROUTES.SIGNUP,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.RESET_PASSWORD,
] as const

export const PROTECTED_ROUTE_PREFIXES = [
  ROUTES.HOME,
  ROUTES.DASHBOARD,
  ROUTES.COMPANY_ONBOARDING,
  ROUTES.CUSTOMERS,
  ROUTES.PROJECTS,
  ROUTES.INSPECTIONS,
  '/settings',
] as const

export const COMPANY_REQUIRED_ROUTE_PREFIXES = [
  ROUTES.HOME,
  ROUTES.DASHBOARD,
  ROUTES.CUSTOMERS,
  ROUTES.PROJECTS,
  ROUTES.INSPECTIONS,
  '/settings',
] as const

export const COMPANY_ONBOARDING_ROUTES = [ROUTES.COMPANY_ONBOARDING] as const

export const PUBLIC_ROUTES = [...GUEST_ONLY_ROUTES, ROUTES.UNAUTHORIZED] as const

export const AUTH_API_PREFIX = '/api/auth'

export const PUBLIC_API_PATHS = ['/api/health', AUTH_API_PREFIX] as const
