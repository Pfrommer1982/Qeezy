import { describe, it, expect, beforeEach } from 'vitest'
import { ref, toValue } from 'vue'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { useNavigation } from '~/composables/useNavigation'

const stateStore = new Map<string, ReturnType<typeof ref<boolean>>>()

mockNuxtImport('useRoute', () => {
  return () => ({
    path: '/dashboard',
  })
})

mockNuxtImport('useI18n', () => {
  return () => ({
    t: (key: string) => {
      const labels: Record<string, string> = {
        'nav.dashboard': 'Dashboard',
        'nav.customers': 'Klanten',
        'nav.projects': 'Projecten',
        'nav.companySettings': 'Bedrijfsinstellingen',
      }
      return labels[key] ?? key
    },
  })
})

mockNuxtImport('useState', () => {
  return <T>(key: string, init?: () => T) => {
    if (!stateStore.has(key)) {
      stateStore.set(key, ref(init?.() as boolean))
    }
    return stateStore.get(key)!
  }
})

describe('useNavigation', () => {
  beforeEach(() => {
    stateStore.clear()
  })

  it('toggles open state', () => {
    const navigation = useNavigation()

    navigation.close()
    expect(toValue(navigation.isOpen)).toBe(false)

    navigation.toggle()
    expect(toValue(navigation.isOpen)).toBe(true)

    navigation.close()
    expect(toValue(navigation.isOpen)).toBe(false)

    navigation.open()
    expect(toValue(navigation.isOpen)).toBe(true)
  })

  it('exposes authenticated navigation items only', () => {
    const navigation = useNavigation()

    expect(toValue(navigation.items)).toEqual([
      {
        label: 'Dashboard',
        path: '/dashboard',
        icon: 'LayoutDashboard',
      },
      {
        label: 'Klanten',
        path: '/customers',
        icon: 'Users',
      },
      {
        label: 'Projecten',
        path: '/projects',
        icon: 'FolderKanban',
      },
      {
        label: 'Bedrijfsinstellingen',
        path: '/settings/company',
        icon: 'Building2',
      },
    ])
  })
})
