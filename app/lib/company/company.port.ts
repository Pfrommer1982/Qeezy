/* eslint-disable no-unused-vars -- Port method signatures document parameter intent */
import type { CreateCompanyInput, Company, UpdateCompanyInput } from '~/types/company'
import type { AppUser, Membership } from '~/types/membership'

export interface CreateCompanyWithOwnerInput extends CreateCompanyInput {
  slug: string
  userId: string
}

export type CompanyPort = {
  findByIdForCompany: (companyId: string) => Promise<Company | null>
  findBySlug: (slug: string) => Promise<Company | null>
  slugExists: (slug: string) => Promise<boolean>
  createCompanyWithOwner: (input: CreateCompanyWithOwnerInput) => Promise<Company>
  updateCompanyForTenant: (companyId: string, input: UpdateCompanyInput) => Promise<Company | null>
}

export type UserPort = {
  findById: (id: string) => Promise<AppUser | null>
  findByAuthUserId: (authUserId: string) => Promise<AppUser | null>
  findByEmail: (email: string) => Promise<AppUser | null>
  createUser: (input: {
    email: string
    name?: string | null
    authUserId: string
  }) => Promise<AppUser>
  linkAuthUserId: (userId: string, authUserId: string) => Promise<AppUser>
}

export type MembershipPort = {
  findByUserId: (userId: string) => Promise<Membership | null>
  listByUserId: (userId: string) => Promise<Membership[]>
  findByUserAndCompany: (userId: string, companyId: string) => Promise<Membership | null>
}

export function mapPrismaCompany(record: {
  id: string
  name: string
  slug: string
  email: string
  phone: string | null
  website: string | null
  street: string | null
  houseNumber: string | null
  postalCode: string | null
  city: string | null
  country: string
  vatNumber: string | null
  chamberOfCommerceNumber: string | null
  logoUrl: string | null
  onboardingStatus: 'PENDING' | 'COMPLETE'
  createdAt: Date
  updatedAt: Date
}): Company {
  return {
    id: record.id,
    name: record.name,
    slug: record.slug,
    email: record.email,
    phone: record.phone,
    website: record.website,
    street: record.street,
    houseNumber: record.houseNumber,
    postalCode: record.postalCode,
    city: record.city,
    country: record.country,
    vatNumber: record.vatNumber,
    chamberOfCommerceNumber: record.chamberOfCommerceNumber,
    logoUrl: record.logoUrl,
    onboardingStatus: record.onboardingStatus,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

export function mapPrismaUser(record: {
  id: string
  email: string
  name: string | null
  authUserId: string | null
  createdAt: Date
  updatedAt: Date
}): AppUser {
  return {
    id: record.id,
    email: record.email,
    name: record.name,
    authUserId: record.authUserId,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

export function mapPrismaMembership(record: {
  id: string
  companyId: string
  userId: string
  role: 'OWNER' | 'ADMIN' | 'ESTIMATOR' | 'FIELD'
  createdAt: Date
}): Membership {
  return {
    id: record.id,
    companyId: record.companyId,
    userId: record.userId,
    role: record.role,
    createdAt: record.createdAt,
  }
}
