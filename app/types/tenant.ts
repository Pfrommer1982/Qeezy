import type { MembershipRole } from '~/types/company'
import { isKnownMembershipRole } from '~/constants/roles'
import { TenantError } from '~/lib/tenant/tenant.errors'

export interface TenantContext {
  readonly authUserId: string
  readonly userId: string
  readonly companyId: string
  readonly membershipId: string
  readonly role: MembershipRole
}

export function createTenantContext(input: {
  authUserId: string
  userId: string
  companyId: string
  membershipId: string
  role: string
}): TenantContext {
  if (!input.authUserId || !input.userId || !input.companyId || !input.membershipId) {
    throw new TenantError('TENANT_CONTEXT_INVALID')
  }

  if (!isKnownMembershipRole(input.role)) {
    throw new TenantError('TENANT_ROLE_UNSUPPORTED')
  }

  return Object.freeze({
    authUserId: input.authUserId,
    userId: input.userId,
    companyId: input.companyId,
    membershipId: input.membershipId,
    role: input.role,
  })
}
