import type { TenantContext } from '~/types/tenant'
import type { AuthUser } from '~/types/auth'

declare module 'h3' {
  interface H3EventContext {
    auth?: {
      user: AuthUser
      accessToken: string
    }
    /** Resolved once per request; null means authenticated without membership */
    tenant?: TenantContext | null
  }
}

export {}
