import type { MembershipRole } from '~/types/company'

export const MEMBERSHIP_ROLES = ['OWNER', 'ADMIN', 'ESTIMATOR', 'FIELD'] as const

export const KNOWN_MEMBERSHIP_ROLES = new Set<MembershipRole>(MEMBERSHIP_ROLES)

export function isKnownMembershipRole(role: string): role is MembershipRole {
  return KNOWN_MEMBERSHIP_ROLES.has(role as MembershipRole)
}
