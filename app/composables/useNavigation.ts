import { authenticatedNavItems } from '~/config/navigation'
import type { NavItem } from '~/types/navigation'

export function useNavigation() {
  const isOpen = useState('navigation-is-open', () => false)
  const route = useRoute()
  const { t } = useI18n()

  const items = computed<NavItem[]>(() =>
    authenticatedNavItems.map((item) => ({
      label: t(item.label),
      path: item.path,
      icon: item.icon,
    })),
  )

  const activePath = computed(() => route.path)

  function toggle(): void {
    isOpen.value = !isOpen.value
  }

  function close(): void {
    isOpen.value = false
  }

  function open(): void {
    isOpen.value = true
  }

  watch(
    () => route.path,
    () => close(),
  )

  return {
    isOpen,
    items,
    activePath,
    toggle,
    close,
    open,
  }
}
