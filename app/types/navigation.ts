import type { NavigationIconName } from '~/config/navigation'

export interface NavItem {
  label: string
  path: string
  icon: NavigationIconName
}
