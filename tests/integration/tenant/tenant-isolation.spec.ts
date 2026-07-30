import { describe, expect, it } from 'vitest'
import type { CompanyPort } from '../../../app/lib/company/company.port'
import { TenantError } from '../../../app/lib/tenant/tenant.errors'
import { CompanyRepository } from '../../../app/services/company/company.repository'
import type { Company, UpdateCompanyInput } from '../../../app/types/company'
import { createTenantContext } from '../../../app/types/tenant'

const companyA: Company = {
  id: 'company-a',
  name: 'Company A',
  slug: 'company-a',
  email: 'a@example.com',
  phone: null,
  website: null,
  street: null,
  houseNumber: null,
  postalCode: null,
  city: null,
  country: 'NL',
  vatNumber: null,
  chamberOfCommerceNumber: null,
  logoUrl: null,
  onboardingStatus: 'COMPLETE',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
}

const companyB: Company = {
  ...companyA,
  id: 'company-b',
  name: 'Company B',
  slug: 'company-b',
  email: 'b@example.com',
}

class InMemoryCompanyPort implements CompanyPort {
  private readonly companies = new Map<string, Company>([
    ['company-a', companyA],
    ['company-b', companyB],
  ])

  findByIdForCompany(companyId: string) {
    return Promise.resolve(this.companies.get(companyId) ?? null)
  }

  findBySlug(slug: string) {
    return Promise.resolve(
      [...this.companies.values()].find((company) => company.slug === slug) ?? null,
    )
  }

  slugExists(slug: string) {
    return this.findBySlug(slug).then(Boolean)
  }

  createCompanyWithOwner() {
    return Promise.reject(new Error('Not implemented in isolation test'))
  }

  updateCompanyForTenant(companyId: string, input: UpdateCompanyInput) {
    const existing = this.companies.get(companyId)
    if (!existing) {
      return Promise.resolve(null)
    }

    const updated = {
      ...existing,
      ...input,
      updatedAt: new Date('2026-07-30T00:00:00.000Z'),
    }
    this.companies.set(companyId, updated)
    return Promise.resolve(updated)
  }
}

describe('tenant repository isolation', () => {
  const tenantA = createTenantContext({
    authUserId: 'auth-a',
    userId: 'user-a',
    companyId: 'company-a',
    membershipId: 'membership-a',
    role: 'OWNER',
  })

  const tenantB = createTenantContext({
    authUserId: 'auth-b',
    userId: 'user-b',
    companyId: 'company-b',
    membershipId: 'membership-b',
    role: 'OWNER',
  })

  it('allows tenant A to read its own company record', async () => {
    const repository = new CompanyRepository(new InMemoryCompanyPort())
    const company = await repository.findForTenant(tenantA)
    expect(company?.id).toBe('company-a')
  })

  it('does not return tenant B data when scoped to tenant A', async () => {
    const repository = new CompanyRepository(new InMemoryCompanyPort())
    const company = await repository.findForTenant(tenantA)
    expect(company?.id).not.toBe('company-b')
  })

  it('prevents tenant A from updating tenant B via scoped repository methods', async () => {
    const port = new InMemoryCompanyPort()
    const repository = new CompanyRepository(port)

    await repository.updateForTenant(tenantA, { name: 'Updated A' })
    const companyBAfter = await port.findByIdForCompany('company-b')
    expect(companyBAfter?.name).toBe('Company B')
  })

  it('returns resource-not-found when updating a missing tenant scope', async () => {
    const repository = new CompanyRepository(new InMemoryCompanyPort())
    const missingTenant = createTenantContext({
      authUserId: 'auth-x',
      userId: 'user-x',
      companyId: 'missing-company',
      membershipId: 'membership-x',
      role: 'OWNER',
    })

    await expect(repository.updateForTenant(missingTenant, { name: 'Nope' })).rejects.toMatchObject({
      code: 'TENANT_RESOURCE_NOT_FOUND',
    })
  })

  it('does not reveal cross-tenant existence through scoped reads', async () => {
    const repository = new CompanyRepository(new InMemoryCompanyPort())
    const missingTenant = createTenantContext({
      authUserId: 'auth-a',
      userId: 'user-a',
      companyId: 'company-b-guessed',
      membershipId: 'membership-a',
      role: 'OWNER',
    })

    const result = await repository.findForTenant(missingTenant)
    expect(result).toBeNull()
  })

  it('scopes all repository operations to the trusted tenant companyId', async () => {
    const repository = new CompanyRepository(new InMemoryCompanyPort())
    const tenantAContext = createTenantContext({
      authUserId: 'auth-a',
      userId: 'user-a',
      companyId: 'company-a',
      membershipId: 'membership-a',
      role: 'OWNER',
    })

    const ownCompany = await repository.findForTenant(tenantAContext)
    expect(ownCompany?.id).toBe('company-a')

    const otherCompany = await repository.findForTenant(tenantB)
    expect(otherCompany?.id).toBe('company-b')
    expect(ownCompany?.id).not.toBe(otherCompany?.id)
  })
})
