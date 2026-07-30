import {
  MembershipRole as PrismaMembershipRole,
  OnboardingStatus as PrismaOnboardingStatus,
} from '~/generated/prisma/client'
import type { PrismaClient } from '~/lib/db/create-prisma-client'
import { CompanyError } from '~/lib/company/company.errors'
import type {
  CompanyPort,
  CreateCompanyWithOwnerInput,
  MembershipPort,
  UserPort,
} from '~/lib/company/company.port'
import {
  mapPrismaCompany as toCompany,
  mapPrismaMembership as toMembership,
  mapPrismaUser as toUser,
} from '~/lib/company/company.port'
import type { UpdateCompanyInput } from '~/types/company'

export class PrismaCompanyAdapter implements CompanyPort {
  private readonly prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  findByIdForCompany(companyId: string) {
    return this.prisma.company
      .findUnique({ where: { id: companyId } })
      .then((record) => (record ? toCompany(record) : null))
  }

  findBySlug(slug: string) {
    return this.prisma.company
      .findUnique({ where: { slug } })
      .then((record) => (record ? toCompany(record) : null))
  }

  slugExists(slug: string) {
    return this.prisma.company
      .findUnique({ where: { slug }, select: { id: true } })
      .then((record) => Boolean(record))
  }

  async createCompanyWithOwner(input: CreateCompanyWithOwnerInput) {
    try {
      const company = await this.prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`company-create:${input.userId}`}))`

        const existingMembership = await tx.membership.findFirst({
          where: { userId: input.userId },
        })

        if (existingMembership) {
          throw new CompanyError('COMPANY_ALREADY_EXISTS')
        }

        const created = await tx.company.create({
          data: {
            name: input.name,
            slug: input.slug,
            email: input.email,
            phone: input.phone,
            website: input.website,
            street: input.street,
            houseNumber: input.houseNumber,
            postalCode: input.postalCode,
            city: input.city,
            country: input.country,
            vatNumber: input.vatNumber,
            chamberOfCommerceNumber: input.chamberOfCommerceNumber,
            logoUrl: input.logoUrl,
            onboardingStatus: PrismaOnboardingStatus.PENDING,
          },
        })

        await tx.membership.create({
          data: {
            companyId: created.id,
            userId: input.userId,
            role: PrismaMembershipRole.OWNER,
          },
        })

        return created
      })

      return toCompany(company)
    } catch (error) {
      if (error instanceof CompanyError) {
        throw error
      }
      if (isUniqueConstraintError(error)) {
        throw new CompanyError('COMPANY_ALREADY_EXISTS')
      }
      throw error
    }
  }

  async updateCompanyForTenant(companyId: string, input: UpdateCompanyInput) {
    try {
      const updated = await this.prisma.company.update({
        where: { id: companyId },
        data: {
          name: input.name,
          email: input.email,
          phone: input.phone,
          website: input.website,
          street: input.street,
          houseNumber: input.houseNumber,
          postalCode: input.postalCode,
          city: input.city,
          country: input.country,
          vatNumber: input.vatNumber,
          chamberOfCommerceNumber: input.chamberOfCommerceNumber,
          logoUrl: input.logoUrl,
          onboardingStatus: input.onboardingStatus
            ? (input.onboardingStatus as PrismaOnboardingStatus)
            : undefined,
        },
      })
      return toCompany(updated)
    } catch (error) {
      if (isRecordNotFoundError(error)) {
        return null
      }
      throw error
    }
  }
}

export class PrismaUserAdapter implements UserPort {
  private readonly prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  findById(id: string) {
    return this.prisma.user
      .findUnique({ where: { id } })
      .then((record) => (record ? toUser(record) : null))
  }

  findByAuthUserId(authUserId: string) {
    return this.prisma.user
      .findUnique({ where: { authUserId } })
      .then((record) => (record ? toUser(record) : null))
  }

  findByEmail(email: string) {
    return this.prisma.user
      .findUnique({ where: { email } })
      .then((record) => (record ? toUser(record) : null))
  }

  createUser(input: { email: string; name?: string | null; authUserId: string }) {
    return this.prisma.user
      .create({
        data: {
          email: input.email,
          name: input.name ?? null,
          authUserId: input.authUserId,
        },
      })
      .then(toUser)
  }

  linkAuthUserId(userId: string, authUserId: string) {
    return this.prisma.user
      .update({
        where: { id: userId },
        data: { authUserId },
      })
      .then(toUser)
  }
}

export class PrismaMembershipAdapter implements MembershipPort {
  private readonly prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  findByUserId(userId: string) {
    return this.listByUserId(userId).then((memberships) => memberships[0] ?? null)
  }

  listByUserId(userId: string) {
    return this.prisma.membership
      .findMany({
        where: { userId },
        orderBy: { createdAt: 'asc' },
      })
      .then((records) => records.map(toMembership))
  }

  findByUserAndCompany(userId: string, companyId: string) {
    return this.prisma.membership
      .findFirst({ where: { userId, companyId } })
      .then((record) => (record ? toMembership(record) : null))
  }
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === 'P2002'
  )
}

function isRecordNotFoundError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === 'P2025'
  )
}
