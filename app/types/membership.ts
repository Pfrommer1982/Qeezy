import type { MembershipRole } from '~/types/company'

export type { TenantContext } from '~/types/tenant'
export { createTenantContext } from '~/types/tenant'

export interface AppUser {
  id: string
  email: string
  name: string | null
  authUserId: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Membership {
  id: string
  companyId: string
  userId: string
  role: MembershipRole
  createdAt: Date
}

/** @deprecated Use TenantContext from ~/types/tenant */
export type LegacyTenantContext = {
  appUserId: string
  companyId: string
  role: MembershipRole
  authUserId: string
}
