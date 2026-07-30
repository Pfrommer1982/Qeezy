export type OnboardingStatus = 'PENDING' | 'COMPLETE'

export type MembershipRole = 'OWNER' | 'ADMIN' | 'ESTIMATOR' | 'FIELD'

export interface Company {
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
  onboardingStatus: OnboardingStatus
  createdAt: Date
  updatedAt: Date
}

export interface CreateCompanyInput {
  name: string
  email: string
  country: string
  phone?: string | null
  website?: string | null
  street?: string | null
  houseNumber?: string | null
  postalCode?: string | null
  city?: string | null
  vatNumber?: string | null
  chamberOfCommerceNumber?: string | null
  logoUrl?: string | null
}

export interface UpdateCompanyInput {
  name?: string
  email?: string
  phone?: string | null
  website?: string | null
  street?: string | null
  houseNumber?: string | null
  postalCode?: string | null
  city?: string | null
  country?: string
  vatNumber?: string | null
  chamberOfCommerceNumber?: string | null
  logoUrl?: string | null
  onboardingStatus?: OnboardingStatus
}

export interface CompanyResponse {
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
  onboardingStatus: OnboardingStatus
  createdAt: string
  updatedAt: string
}

export function toCompanyResponse(company: Company): CompanyResponse {
  return {
    id: company.id,
    name: company.name,
    slug: company.slug,
    email: company.email,
    phone: company.phone,
    website: company.website,
    street: company.street,
    houseNumber: company.houseNumber,
    postalCode: company.postalCode,
    city: company.city,
    country: company.country,
    vatNumber: company.vatNumber,
    chamberOfCommerceNumber: company.chamberOfCommerceNumber,
    logoUrl: company.logoUrl,
    onboardingStatus: company.onboardingStatus,
    createdAt: company.createdAt.toISOString(),
    updatedAt: company.updatedAt.toISOString(),
  }
}
