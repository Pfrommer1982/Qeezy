import { ROUTES } from './routes'

export const authenticatedNavItems = [
  {
    label: 'nav.dashboard',
    path: ROUTES.DASHBOARD,
    icon: 'LayoutDashboard' as const,
  },
  {
    label: 'nav.customers',
    path: ROUTES.CUSTOMERS,
    icon: 'Users' as const,
  },
  {
    label: 'nav.projects',
    path: ROUTES.PROJECTS,
    icon: 'FolderKanban' as const,
  },
  {
    label: 'nav.companySettings',
    path: ROUTES.COMPANY_SETTINGS,
    icon: 'Building2' as const,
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
