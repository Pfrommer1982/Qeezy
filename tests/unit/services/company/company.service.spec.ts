import { describe, expect, it, vi } from 'vitest'
import { CompanyError } from '../../../../app/lib/company/company.errors'
import { TenantError } from '../../../../app/lib/tenant/tenant.errors'
import { AuditService } from '../../../../app/services/audit/audit.service'
import { TenantAuthorizationService } from '../../../../app/services/authorization/tenant-authorization.service'
import { CompanyService } from '../../../../app/services/company/company.service'
import type { CompanyRepository } from '../../../../app/services/company/company.repository'
import {
  AUTHORIZATION_DENIED_EVENT,
  DUPLICATE_INITIAL_COMPANY_EVENT,
  EventBus,
} from '../../../../app/services/events/event-bus'
import { MembershipService } from '../../../../app/services/membership/membership.service'
import type { Company } from '../../../../app/types/company'
import { createTenantContext } from '../../../../app/types/tenant'

const authUser = { id: 'auth-1', email: 'owner@example.com', emailConfirmed: true }

const ownerTenant = createTenantContext({
  authUserId: authUser.id,
  userId: 'user-1',
  companyId: 'company-1',
  membershipId: 'membership-1',
  role: 'OWNER',
})

const fieldTenant = createTenantContext({
  authUserId: authUser.id,
  userId: 'user-1',
  companyId: 'company-1',
  membershipId: 'membership-1',
  role: 'FIELD',
})

const baseCompany: Company = {
  id: 'company-1',
  name: 'Demo BV',
  slug: 'demo-bv',
  email: 'owner@example.com',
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
  onboardingStatus: 'PENDING',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
}

function createService(overrides: {
  companyRepository?: Partial<CompanyRepository>
  membershipService?: Partial<MembershipService>
  tenantAuthorization?: TenantAuthorizationService
}) {
  const companyRepository = {
    findForTenant: vi.fn().mockResolvedValue(baseCompany),
    slugExists: vi.fn().mockResolvedValue(false),
    createCompanyWithOwner: vi.fn().mockResolvedValue(baseCompany),
    updateForTenant: vi.fn().mockResolvedValue({ ...baseCompany, onboardingStatus: 'COMPLETE' }),
    ...overrides.companyRepository,
  } as unknown as CompanyRepository

  const membershipService = {
    ensureAppUser: vi.fn().mockResolvedValue({
      id: 'user-1',
      email: authUser.email,
      name: null,
      authUserId: authUser.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
    findMembershipByUserId: vi.fn().mockResolvedValue(null),
    ...overrides.membershipService,
  } as unknown as MembershipService

  const eventBus = new EventBus()
  const auditService = new AuditService()
  const tenantAuthorization =
    overrides.tenantAuthorization ?? new TenantAuthorizationService(eventBus, auditService)

  const service = new CompanyService(
    companyRepository,
    membershipService,
    tenantAuthorization,
    eventBus,
    auditService,
  )

  return { service, companyRepository, membershipService, auditService, eventBus }
}

describe('CompanyService', () => {
  it('creates an initial company and owner membership atomically via repository', async () => {
    const { service, companyRepository, auditService } = createService({})

    const company = await service.createInitialCompany(authUser, {
      name: 'Demo BV',
      email: 'owner@example.com',
      country: 'NL',
    })

    expect(company.id).toBe('company-1')
    expect(companyRepository.createCompanyWithOwner).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Demo BV',
        userId: 'user-1',
        slug: 'demo-bv',
      }),
    )
    expect(auditService.listEntries()).toHaveLength(1)
  })

  it('prevents creating a second initial company', async () => {
    const { service, eventBus, auditService } = createService({
      membershipService: {
        findMembershipByUserId: vi.fn().mockResolvedValue({
          id: 'membership-1',
          companyId: 'company-1',
          userId: 'user-1',
          role: 'OWNER',
          createdAt: new Date(),
        }),
      },
    })

    const deniedEvents: unknown[] = []
    eventBus.on(DUPLICATE_INITIAL_COMPANY_EVENT, (payload) => deniedEvents.push(payload))

    await expect(
      service.createInitialCompany(authUser, {
        name: 'Demo BV',
        email: 'owner@example.com',
        country: 'NL',
      }),
    ).rejects.toMatchObject({ code: 'COMPANY_ALREADY_EXISTS' })

    expect(deniedEvents).toHaveLength(1)
    expect(auditService.listEntries().some((entry) => entry.event === DUPLICATE_INITIAL_COMPANY_EVENT)).toBe(
      true,
    )
  })

  it('returns the current company for authorized members', async () => {
    const { service, companyRepository } = createService({})

    const company = await service.getCurrentCompany(ownerTenant)
    expect(company?.id).toBe('company-1')
    expect(companyRepository.findForTenant).toHaveBeenCalledWith(ownerTenant)
  })

  it('rejects unauthorized company updates', async () => {
    const { service, eventBus } = createService({})
    const deniedEvents: unknown[] = []
    eventBus.on(AUTHORIZATION_DENIED_EVENT, (payload) => deniedEvents.push(payload))

    await expect(service.updateCurrentCompany(fieldTenant, { name: 'Updated' })).rejects.toMatchObject({
      code: 'TENANT_PERMISSION_DENIED',
    })
    expect(deniedEvents).toHaveLength(1)
  })

  it('updates the current company for owners', async () => {
    const { service, companyRepository } = createService({})

    const updated = await service.updateCurrentCompany(ownerTenant, { name: 'Updated BV' })
    expect(updated.onboardingStatus).toBe('COMPLETE')
    expect(companyRepository.updateForTenant).toHaveBeenCalledWith(
      ownerTenant,
      expect.objectContaining({ name: 'Updated BV', onboardingStatus: 'COMPLETE' }),
    )
  })

  it('returns null when tenant context is missing', async () => {
    const { service } = createService({})
    await expect(service.getCurrentCompany(null)).resolves.toBeNull()
  })

  it('throws when updating without tenant resource', async () => {
    const { service } = createService({
      companyRepository: {
        findForTenant: vi.fn().mockResolvedValue(null),
      },
    })

    await expect(service.updateCurrentCompany(ownerTenant, { name: 'Updated' })).rejects.toBeInstanceOf(
      TenantError,
    )
  })

  it('maps repository duplicate errors to security audit events', async () => {
    const { service, eventBus } = createService({
      companyRepository: {
        createCompanyWithOwner: vi.fn().mockRejectedValue(new CompanyError('COMPANY_ALREADY_EXISTS')),
      },
    })

    const deniedEvents: unknown[] = []
    eventBus.on(DUPLICATE_INITIAL_COMPANY_EVENT, (payload) => deniedEvents.push(payload))

    await expect(
      service.createInitialCompany(authUser, {
        name: 'Demo BV',
        email: 'owner@example.com',
        country: 'NL',
      }),
    ).rejects.toMatchObject({ code: 'COMPANY_ALREADY_EXISTS' })

    expect(deniedEvents).toHaveLength(1)
  })
})
