import type { MembershipPort, UserPort } from '~/lib/company/company.port'
import type { AppUser, Membership } from '~/types/membership'

export class UserRepository {
  private readonly userPort: UserPort

  constructor(userPort: UserPort) {
    this.userPort = userPort
  }

  findById(id: string): Promise<AppUser | null> {
    return this.userPort.findById(id)
  }

  findByAuthUserId(authUserId: string): Promise<AppUser | null> {
    return this.userPort.findByAuthUserId(authUserId)
  }

  findByEmail(email: string): Promise<AppUser | null> {
    return this.userPort.findByEmail(email)
  }

  createUser(input: { email: string; name?: string | null; authUserId: string }): Promise<AppUser> {
    return this.userPort.createUser(input)
  }

  linkAuthUserId(userId: string, authUserId: string): Promise<AppUser> {
    return this.userPort.linkAuthUserId(userId, authUserId)
  }
}

export class MembershipRepository {
  private readonly membershipPort: MembershipPort

  constructor(membershipPort: MembershipPort) {
    this.membershipPort = membershipPort
  }

  findByUserId(userId: string): Promise<Membership | null> {
    return this.membershipPort.findByUserId(userId)
  }

  listByUserId(userId: string): Promise<Membership[]> {
    return this.membershipPort.listByUserId(userId)
  }

  findByUserAndCompany(userId: string, companyId: string): Promise<Membership | null> {
    return this.membershipPort.findByUserAndCompany(userId, companyId)
  }
}
