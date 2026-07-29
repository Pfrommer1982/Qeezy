import { ROUTES } from './routes'

export const authenticatedNavItems = [
  {
    label: 'nav.dashboard',
    path: ROUTES.DASHBOARD,
    icon: 'LayoutDashboard' as const,
  },
] as const

export const publicNavItems = [
  {
    label: 'nav.login',
    path: ROUTES.LOGIN,
    icon: 'LogIn' as const,
  },
] as const

export type NavigationIconName =
  (typeof authenticatedNavItems)[number]['icon'] | (typeof publicNavItems)[number]['icon']
