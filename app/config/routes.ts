export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  LOGIN: '/login',
} as const

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES]
