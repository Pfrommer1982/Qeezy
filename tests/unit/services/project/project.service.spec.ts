import { describe, expect, it, vi } from 'vitest'
import { AuditService } from '../../../../app/services/audit/audit.service'
import { TenantAuthorizationService } from '../../../../app/services/authorization/tenant-authorization.service'
import type { CustomerRepository } from '../../../../app/services/customer/customer.repository'
import { ProjectService } from '../../../../app/services/project/project.service'
import type { ProjectRepository } from '../../../../app/services/project/project.repository'
import { EventBus } from '../../../../app/services/events/event-bus'
import { createTenantContext } from '../../../../app/types/tenant'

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

const activeCustomer = {
  id: 'demo_customer_private01',
  companyId: 'company-1',
  type: 'PRIVATE' as const,
  displayName: 'Jan Jansen',
  firstName: 'Jan',
  lastName: 'Jansen',
  companyName: null,
  email: null,
  phone: null,
  secondaryPhone: null,
  street: 'Straat',
  houseNumber: '1',
  houseNumberAddition: null,
  postalCode: '1234 AB',
  city: 'Amsterdam',
  country: 'NL',
  notes: null,
  archivedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
}

const sampleProject = {
  id: 'demo_project_qeezy_dev01',
  companyId: 'company-1',
  customerId: activeCustomer.id,
  reference: 'PRJ-2026-000001',
  title: 'Project',
  description: null,
  status: 'DRAFT' as const,
  workType: 'EXTERIOR' as const,
  siteStreet: null,
  siteHouseNumber: null,
  siteHouseNumberAddition: null,
  sitePostalCode: null,
  siteCity: null,
  siteCountry: 'NL',
  contactName: null,
  contactEmail: null,
  contactPhone: null,
  desiredStartDate: null,
  desiredCompletionDate: null,
  internalNotes: null,
  archivedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  customerDisplayName: 'Jan Jansen',
}

function createService(
  projectRepository: Partial<ProjectRepository>,
  customerRepository: Partial<CustomerRepository> = {},
) {
  const projectRepo = {
    listForTenant: vi.fn(),
    listForCustomerForTenant: vi.fn(),
    findByIdForTenant: vi.fn(),
    createForTenant: vi.fn(),
    updateForTenant: vi.fn(),
    transitionStatusForTenant: vi.fn(),
    archiveForTenant: vi.fn(),
    restoreForTenant: vi.fn(),
    allocateReferenceForTenant: vi.fn(),
    ...projectRepository,
  } as unknown as ProjectRepository

  const customerRepo = {
    findByIdForTenant: vi.fn(),
    ...customerRepository,
  } as unknown as CustomerRepository

  const eventBus = new EventBus()
  const auditService = new AuditService()
  const tenantAuthorization = new TenantAuthorizationService(eventBus, auditService)

  return new ProjectService(
    projectRepo,
    customerRepo,
    tenantAuthorization,
    eventBus,
    auditService,
  )
}

describe('ProjectService', () => {
  it('creates a project for an active customer', async () => {
    const service = createService(
      {
        allocateReferenceForTenant: vi.fn().mockResolvedValue('PRJ-2026-000010'),
        createForTenant: vi.fn().mockResolvedValue(sampleProject),
      },
      {
        findByIdForTenant: vi.fn().mockResolvedValue(activeCustomer),
      },
    )

    const result = await service.createProject(ownerTenant, {
      customerId: activeCustomer.id,
      title: 'Project',
      siteCountry: 'NL',
    })

    expect(result.reference).toBe('PRJ-2026-000001')
  })

  it('rejects create for archived customer', async () => {
    const service = createService(
      {},
      {
        findByIdForTenant: vi.fn().mockResolvedValue({
          ...activeCustomer,
          archivedAt: new Date(),
        }),
      },
    )

    await expect(
      service.createProject(ownerTenant, {
        customerId: activeCustomer.id,
        title: 'Project',
        siteCountry: 'NL',
      }),
    ).rejects.toMatchObject({ code: 'PROJECT_CUSTOMER_ARCHIVED' })
  })

  it('denies FIELD project create', async () => {
    const service = createService({})

    await expect(
      service.createProject(fieldTenant, {
        customerId: activeCustomer.id,
        title: 'Project',
        siteCountry: 'NL',
      }),
    ).rejects.toMatchObject({ code: 'TENANT_PERMISSION_DENIED' })
  })

  it('rejects invalid status transition', async () => {
    const service = createService({
      findByIdForTenant: vi.fn().mockResolvedValue(sampleProject),
    })

    await expect(
      service.transitionProjectStatus(ownerTenant, sampleProject.id, 'WON'),
    ).rejects.toMatchObject({ code: 'PROJECT_STATUS_TRANSITION_INVALID' })
  })

  it('restricts ESTIMATOR to pre-sales statuses', async () => {
    const service = createService({
      findByIdForTenant: vi.fn().mockResolvedValue({ ...sampleProject, status: 'QUOTED' }),
    })

    await expect(
      service.transitionProjectStatus(estimatorTenant, sampleProject.id, 'WON'),
    ).rejects.toMatchObject({ code: 'PROJECT_PERMISSION_DENIED' })
  })

  it('allows valid status transition', async () => {
    const service = createService({
      findByIdForTenant: vi.fn().mockResolvedValue(sampleProject),
      transitionStatusForTenant: vi.fn().mockResolvedValue({
        ...sampleProject,
        status: 'INTAKE',
      }),
    })

    const result = await service.transitionProjectStatus(ownerTenant, sampleProject.id, 'INTAKE')
    expect(result.status).toBe('INTAKE')
  })
})
