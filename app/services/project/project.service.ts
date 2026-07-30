import { ProjectError } from '~/lib/project/project.errors'
import {
  canEstimatorSetStatus,
  canTransitionProjectStatus,
} from '~/lib/project/project.status-transitions'
import type { AuditService } from '~/services/audit/audit.service'
import type { TenantAuthorizationService } from '~/services/authorization/tenant-authorization.service'
import type { CustomerRepository } from '~/services/customer/customer.repository'
import type { ProjectRepository } from '~/services/project/project.repository'
import {
  PROJECT_ARCHIVED_EVENT,
  PROJECT_CREATED_EVENT,
  PROJECT_RESTORED_EVENT,
  PROJECT_STATUS_CHANGED_EVENT,
  PROJECT_UPDATED_EVENT,
  type EventBus,
} from '~/services/events/event-bus'
import type {
  CreateProjectInput,
  ProjectListItem,
  ProjectListQuery,
  ProjectListResult,
  ProjectStatus,
  UpdateProjectInput,
} from '~/types/project'
import type { TenantContext } from '~/types/tenant'
import { TenantError } from '~/lib/tenant/tenant.errors'

export class ProjectService {
  private readonly projectRepository: ProjectRepository
  private readonly customerRepository: CustomerRepository
  private readonly tenantAuthorization: TenantAuthorizationService
  private readonly eventBus: EventBus
  private readonly auditService: AuditService

  constructor(
    projectRepository: ProjectRepository,
    customerRepository: CustomerRepository,
    tenantAuthorization: TenantAuthorizationService,
    eventBus: EventBus,
    auditService: AuditService,
  ) {
    this.projectRepository = projectRepository
    this.customerRepository = customerRepository
    this.tenantAuthorization = tenantAuthorization
    this.eventBus = eventBus
    this.auditService = auditService
  }

  listProjects(tenant: TenantContext, query: ProjectListQuery): Promise<ProjectListResult> {
    this.tenantAuthorization.require(tenant, 'project:read')
    return this.projectRepository.listForTenant(tenant, query)
  }

  listProjectsForCustomer(
    tenant: TenantContext,
    customerId: string,
    query: ProjectListQuery,
  ): Promise<ProjectListResult> {
    this.tenantAuthorization.require(tenant, 'project:read')
    return this.projectRepository.listForCustomerForTenant(tenant, customerId, query)
  }

  async getProject(tenant: TenantContext, projectId: string): Promise<ProjectListItem> {
    this.tenantAuthorization.require(tenant, 'project:read')
    return this.requireProject(tenant, projectId)
  }

  async createProject(tenant: TenantContext, input: CreateProjectInput): Promise<ProjectListItem> {
    this.tenantAuthorization.require(tenant, 'project:create')

    const customer = await this.customerRepository.findByIdForTenant(tenant, input.customerId)
    if (!customer) {
      throw new ProjectError('PROJECT_CUSTOMER_NOT_FOUND', 'Customer not found.')
    }
    if (customer.archivedAt) {
      throw new ProjectError('PROJECT_CUSTOMER_ARCHIVED', 'Cannot create project for archived customer.')
    }

    const createInput = { ...input }
    if (input.useCustomerAddress) {
      createInput.siteStreet = customer.street
      createInput.siteHouseNumber = customer.houseNumber
      createInput.siteHouseNumberAddition = customer.houseNumberAddition
      createInput.sitePostalCode = customer.postalCode
      createInput.siteCity = customer.city
      createInput.siteCountry = customer.country
    }

    const year = new Date().getFullYear()
    let reference: string
    try {
      reference = await this.projectRepository.allocateReferenceForTenant(tenant, year)
    } catch {
      throw new ProjectError('PROJECT_REFERENCE_GENERATION_FAILED', 'Could not allocate project reference.')
    }

    const project = await this.projectRepository.createForTenant(tenant, {
      ...createInput,
      reference,
    })

    this.emitProjectEvent(PROJECT_CREATED_EVENT, tenant, project.id, { customerId: project.customerId })
    return project
  }

  async updateProject(
    tenant: TenantContext,
    projectId: string,
    input: UpdateProjectInput,
  ): Promise<ProjectListItem> {
    this.tenantAuthorization.require(tenant, 'project:update')

    await this.requireProject(tenant, projectId)
    const updated = await this.projectRepository.updateForTenant(tenant, projectId, input)
    if (!updated) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }

    this.emitProjectEvent(PROJECT_UPDATED_EVENT, tenant, updated.id)
    return updated
  }

  async transitionProjectStatus(
    tenant: TenantContext,
    projectId: string,
    status: ProjectStatus,
  ): Promise<ProjectListItem> {
    this.tenantAuthorization.require(tenant, 'project:change_status')

    const existing = await this.requireProject(tenant, projectId)
    this.assertStatusChangeAllowed(tenant, existing.status, status)

    if (existing.status === status) {
      return existing
    }

    if (!canTransitionProjectStatus(existing.status, status)) {
      throw new ProjectError(
        'PROJECT_STATUS_TRANSITION_INVALID',
        `Cannot transition from ${existing.status} to ${status}.`,
      )
    }

    const updated = await this.projectRepository.transitionStatusForTenant(tenant, projectId, status)
    if (!updated) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }

    this.emitProjectEvent(PROJECT_STATUS_CHANGED_EVENT, tenant, updated.id, {
      fromStatus: existing.status,
      toStatus: status,
    })
    return updated
  }

  async archiveProject(tenant: TenantContext, projectId: string): Promise<ProjectListItem> {
    this.tenantAuthorization.require(tenant, 'project:archive')

    const archived = await this.projectRepository.archiveForTenant(tenant, projectId)
    if (!archived) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }

    this.emitProjectEvent(PROJECT_ARCHIVED_EVENT, tenant, archived.id)
    return archived
  }

  async restoreProject(tenant: TenantContext, projectId: string): Promise<ProjectListItem> {
    this.tenantAuthorization.require(tenant, 'project:restore')

    const restored = await this.projectRepository.restoreForTenant(tenant, projectId)
    if (!restored) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }

    this.emitProjectEvent(PROJECT_RESTORED_EVENT, tenant, restored.id)
    return restored
  }

  private assertStatusChangeAllowed(
    tenant: TenantContext,
    from: ProjectStatus,
    to: ProjectStatus,
  ): void {
    if (tenant.role === 'ESTIMATOR' && !canEstimatorSetStatus(to)) {
      throw new ProjectError(
        'PROJECT_PERMISSION_DENIED',
        'Estimator cannot set this project status.',
      )
    }
    if (from === to) {
      return
    }
  }

  private async requireProject(tenant: TenantContext, projectId: string): Promise<ProjectListItem> {
    const project = await this.projectRepository.findByIdForTenant(tenant, projectId)
    if (!project) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }
    return project
  }

  private emitProjectEvent(
    event: string,
    tenant: TenantContext,
    projectId: string,
    extra: Record<string, unknown> = {},
  ): void {
    const payload = {
      companyId: tenant.companyId,
      userId: tenant.userId,
      projectId,
      recordedAt: new Date().toISOString(),
      ...extra,
    }
    this.eventBus.emit(event, payload)
    this.auditService.append(event, payload)
  }
}
