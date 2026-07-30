import type { H3Event } from 'h3'
import { TenantError } from '~/lib/tenant/tenant.errors'
import type { AuthUser } from '~/types/auth'
import type { TenantContext } from '~/types/tenant'
import { AuthError } from '~/lib/auth/auth.errors'
import { TENANT_CONTEXT_FAILED_EVENT } from '~/services/events/event-bus'
import { getMembershipService } from './company-services'
import { getAuditServiceInstance, getEventBusInstance } from './tenant-services'

export function requireAuthenticatedUser(event: H3Event): AuthUser {
  const auth = event.context.auth
  if (!auth?.user) {
    throw new AuthError('AUTH_NOT_AUTHENTICATED')
  }
  return auth.user
}

export async function resolveTenantContext(event: H3Event): Promise<TenantContext | null> {
  if (event.context.tenant !== undefined) {
    return event.context.tenant
  }

  const authUser = requireAuthenticatedUser(event)

  try {
    const membershipService = getMembershipService()
    const tenant = await membershipService.resolveTenantContext(authUser)
    event.context.tenant = tenant
    return tenant
  } catch (error) {
    if (error instanceof TenantError) {
      getEventBusInstance().emit(TENANT_CONTEXT_FAILED_EVENT, {
        code: error.code,
        authUserId: authUser.id,
      })
      getAuditServiceInstance().append(TENANT_CONTEXT_FAILED_EVENT, {
        code: error.code,
        authUserId: authUser.id,
      })
    }
    throw error
  }
}

export async function requireTenantContext(event: H3Event): Promise<TenantContext> {
  const tenant = await resolveTenantContext(event)
  if (!tenant) {
    throw new TenantError('TENANT_MEMBERSHIP_MISSING')
  }
  return tenant
}
