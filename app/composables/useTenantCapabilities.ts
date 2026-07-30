import type { Permission } from '~/types/permissions'

export interface TenantCapabilities {
  role: string | null
  permissions: Permission[]
}

export function useTenantCapabilities() {
  const capabilities = useState<TenantCapabilities>('tenant-capabilities', () => ({
    role: null,
    permissions: [],
  }))

  const requestFetch = useRequestFetch()
  let loadPromise: Promise<TenantCapabilities> | null = null

  async function loadCapabilities(): Promise<TenantCapabilities> {
    if (capabilities.value.permissions.length > 0) {
      return capabilities.value
    }

    if (!loadPromise) {
      loadPromise = requestFetch<{ tenant?: { role: string; permissions: Permission[] } | null }>(
        '/api/auth/me',
      )
        .then((response) => {
          const next = {
            role: response.tenant?.role ?? null,
            permissions: response.tenant?.permissions ?? [],
          }
          capabilities.value = next
          return next
        })
        .finally(() => {
          loadPromise = null
        })
    }

    return loadPromise
  }

  function can(permission: Permission): boolean {
    return capabilities.value.permissions.includes(permission)
  }

  function clearCapabilities(): void {
    capabilities.value = { role: null, permissions: [] }
  }

  return {
    capabilities,
    loadCapabilities,
    can,
    clearCapabilities,
  }
}
