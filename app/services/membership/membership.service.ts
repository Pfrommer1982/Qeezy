import { TenantError } from '~/lib/tenant/tenant.errors'
import { createTenantContext } from '~/types/tenant'
import type { MembershipRepository, UserRepository } from '~/services/membership/membership.repository'
import type { AppUser, Membership } from '~/types/membership'
import type { TenantContext } from '~/types/tenant'
import type { AuthUser } from '~/types/auth'

export class MembershipService {
  private readonly userRepository: UserRepository
  private readonly membershipRepository: MembershipRepository

  constructor(userRepository: UserRepository, membershipRepository: MembershipRepository) {
    this.userRepository = userRepository
    this.membershipRepository = membershipRepository
  }

  async ensureAppUser(authUser: AuthUser, name?: string | null): Promise<AppUser> {
    const byAuthId = await this.userRepository.findByAuthUserId(authUser.id)
    if (byAuthId) {
      return byAuthId
    }

    const byEmail = await this.userRepository.findByEmail(authUser.email)
    if (byEmail) {
      if (!byEmail.authUserId) {
        return this.userRepository.linkAuthUserId(byEmail.id, authUser.id)
      }
      return byEmail
    }

    return this.userRepository.createUser({
      email: authUser.email,
      name: name ?? null,
      authUserId: authUser.id,
    })
  }

  findMembershipByUserId(userId: string): Promise<Membership | null> {
    return this.resolveActiveMembership(userId)
  }

  listMembershipsByUserId(userId: string): Promise<Membership[]> {
    return this.membershipRepository.listByUserId(userId)
  }

  findMembershipForCompany(userId: string, companyId: string): Promise<Membership | null> {
    return this.membershipRepository.findByUserAndCompany(userId, companyId)
  }

  async resolveActiveMembership(userId: string): Promise<Membership | null> {
    const memberships = await this.membershipRepository.listByUserId(userId)

    if (memberships.length === 0) {
      return null
    }

    if (memberships.length === 1) {
      return memberships[0] ?? null
    }

    throw new TenantError('TENANT_AMBIGUOUS_MEMBERSHIP')
  }

  async resolveTenantContext(authUser: AuthUser, name?: string | null): Promise<TenantContext | null> {
    const appUser = await this.ensureAppUser(authUser, name)
    const membership = await this.resolveActiveMembership(appUser.id)

    if (!membership) {
      return null
    }

    return createTenantContext({
      authUserId: authUser.id,
      userId: appUser.id,
      companyId: membership.companyId,
      membershipId: membership.id,
      role: membership.role,
    })
  }
}
