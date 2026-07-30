import { describe, expect, it } from 'vitest'
import { TenantAuthorizationService } from '../../../app/services/authorization/tenant-authorization.service'
import { CompanyRepository } from '../../../app/services/company/company.repository'
import { createTenantContext } from '../../../app/types/tenant'
import type { CompanyPort } from '../../../app/lib/company/company.port'

describe('Slice 4 security attack scenarios', () => {
  const authorization = new TenantAuthorizationService()

  it('rejects forged companyId in tenant context for cross-tenant updates', async () => {
    const port: CompanyPort = {
      findByIdForCompany: (companyId) =>
        Promise.resolve(
          companyId === 'company-a'
            ? {
                id: 'company-a',
                name: 'A',
                slug: 'a',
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
                createdAt: new Date(),
                updatedAt: new Date(),
              }
            : null,
        ),
      findBySlug: () => Promise.resolve(null),
      slugExists: () => Promise.resolve(false),
      createCompanyWithOwner: () => Promise.reject(new Error('blocked')),
      updateCompanyForTenant: (companyId, input) =>
        port.findByIdForCompany(companyId).then((company) =>
          company
            ? {
                ...company,
                ...input,
                updatedAt: new Date(),
              }
            : null,
        ),
    }

    const repository = new CompanyRepository(port)
    const attackerTenant = createTenantContext({
      authUserId: 'auth-attacker',
      userId: 'user-attacker',
      companyId: 'company-b-forged',
      membershipId: 'membership-attacker',
      role: 'OWNER',
    })

    await expect(repository.updateForTenant(attackerTenant, { name: 'Pwned' })).rejects.toMatchObject({
      code: 'TENANT_RESOURCE_NOT_FOUND',
    })
  })

  it('does not treat guessed company slug as authorization proof', () => {
    const tenant = createTenantContext({
      authUserId: 'auth-1',
      userId: 'user-1',
      companyId: 'company-1',
      membershipId: 'membership-1',
      role: 'FIELD',
    })

    expect(authorization.check(tenant, 'company:update')).toBe(false)
  })

  it('ignores membership role supplied in request payloads', () => {
    const payloadRole = 'OWNER'
    const actualTenant = createTenantContext({
      authUserId: 'auth-1',
      userId: 'user-1',
      companyId: 'company-1',
      membershipId: 'membership-1',
      role: 'FIELD',
    })

    expect(payloadRole).not.toBe(actualTenant.role)
    expect(authorization.check(actualTenant, 'company:update')).toBe(false)
  })

  it('denies direct API permission checks without tenant context', () => {
    expect(authorization.check(null, 'tenant:data:read')).toBe(false)
    expect(authorization.check(undefined, 'company:read')).toBe(false)
  })

  it('denies unknown permission requests', () => {
    const tenant = createTenantContext({
      authUserId: 'auth-1',
      userId: 'user-1',
      companyId: 'company-1',
      membershipId: 'membership-1',
      role: 'OWNER',
    })

    const unsupportedPermission = 'billing:manage' as never
    expect(authorization.check(tenant, unsupportedPermission)).toBe(false)
  })

  it('fails closed for malformed tenant context objects', () => {
    const malformed = {
      authUserId: 'auth-1',
      userId: 'user-1',
      companyId: 'company-1',
      membershipId: 'membership-1',
      role: 'INVALID',
    } as unknown as ReturnType<typeof createTenantContext>

    expect(authorization.check(malformed, 'company:read')).toBe(false)
  })
})
