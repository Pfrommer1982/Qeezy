import { describe, expect, it, vi } from 'vitest'
import { AuditService } from '../../../../app/services/audit/audit.service'
import { TenantAuthorizationService } from '../../../../app/services/authorization/tenant-authorization.service'
import { CustomerService } from '../../../../app/services/customer/customer.service'
import type { CustomerRepository } from '../../../../app/services/customer/customer.repository'
import { EventBus } from '../../../../app/services/events/event-bus'
import { createTenantContext } from '../../../../app/types/tenant'
import { TenantError } from '../../../../app/lib/tenant/tenant.errors'

const ownerTenant = createTenantContext({
  authUserId: 'auth-1',
  userId: 'user-1',
  companyId: 'company-1',
  membershipId: 'membership-1',
  role: 'OWNER',
})

const fieldTenant = createTenantContext({
  authUserId: 'auth-2',
  userId: 'user-2',
  companyId: 'company-1',
  membershipId: 'membership-2',
  role: 'FIELD',
})

const estimatorTenant = createTenantContext({
  authUserId: 'auth-3',
  userId: 'user-3',
  companyId: 'company-1',
  membershipId: 'membership-3',
  role: 'ESTIMATOR',
})

const sampleCustomer = {
  id: 'demo_customer_private01',
  companyId: 'company-1',
  type: 'PRIVATE' as const,
  displayName: 'Jan Jansen',
  firstName: 'Jan',
  lastName: 'Jansen',
  companyName: null,
  email: 'jan@example.nl',
  phone: null,
  secondaryPhone: null,
  street: null,
  houseNumber: null,
  houseNumberAddition: null,
  postalCode: null,
  city: null,
  country: 'NL',
  notes: null,
  archivedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
}

function createService(repository: Partial<CustomerRepository>) {
  const customerRepository = {
    listForTenant: vi.fn(),
    findByIdForTenant: vi.fn(),
    createForTenant: vi.fn(),
    updateForTenant: vi.fn(),
    archiveForTenant: vi.fn(),
    restoreForTenant: vi.fn(),
    ...repository,
  } as unknown as CustomerRepository

  const eventBus = new EventBus()
  const auditService = new AuditService()
  const tenantAuthorization = new TenantAuthorizationService(eventBus, auditService)

  return {
    service: new CustomerService(customerRepository, tenantAuthorization, eventBus, auditService),
    customerRepository,
    auditService,
  }
}

describe('CustomerService', () => {
  it('creates a private customer for owners', async () => {
    const { service, customerRepository } = createService({
      createForTenant: vi.fn().mockResolvedValue(sampleCustomer),
    })

    const customer = await service.createCustomer(ownerTenant, {
      type: 'PRIVATE',
      firstName: 'Jan',
      lastName: 'Jansen',
      country: 'NL',
    })

    expect(customer.id).toBe('demo_customer_private01')
    expect(customerRepository.createForTenant).toHaveBeenCalled()
  })

  it('denies create for field role', async () => {
    const { service } = createService({})

    await expect(
      service.createCustomer(fieldTenant, {
        type: 'PRIVATE',
        firstName: 'Jan',
        lastName: 'Jansen',
        country: 'NL',
      }),
    ).rejects.toMatchObject({ code: 'TENANT_PERMISSION_DENIED' })
  })

  it('denies archive for estimator role', async () => {
    const { service } = createService({})

    await expect(service.archiveCustomer(estimatorTenant, 'demo_customer_private01')).rejects.toMatchObject({
      code: 'TENANT_PERMISSION_DENIED',
    })
  })

  it('returns not found for missing tenant customer', async () => {
    const { service } = createService({
      findByIdForTenant: vi.fn().mockResolvedValue(null),
    })

    await expect(service.getCustomer(ownerTenant, 'missing-id')).rejects.toBeInstanceOf(TenantError)
  })

  it('archives and restores customers for owners', async () => {
    const archived = { ...sampleCustomer, archivedAt: new Date() }
    const { service, customerRepository } = createService({
      archiveForTenant: vi.fn().mockResolvedValue(archived),
      restoreForTenant: vi.fn().mockResolvedValue(sampleCustomer),
    })

    await service.archiveCustomer(ownerTenant, sampleCustomer.id)
    await service.restoreCustomer(ownerTenant, sampleCustomer.id)

    expect(customerRepository.archiveForTenant).toHaveBeenCalled()
    expect(customerRepository.restoreForTenant).toHaveBeenCalled()
  })
})
