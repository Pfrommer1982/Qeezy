import type { ProjectPort } from '~/lib/project/project.port'
import type {
  CreateProjectInput,
  ProjectListItem,
  ProjectListQuery,
  ProjectListResult,
  ProjectStatus,
  UpdateProjectInput,
} from '~/types/project'
import type { TenantContext } from '~/types/tenant'

export class ProjectRepository {
  private readonly port: ProjectPort

  constructor(port: ProjectPort) {
    this.port = port
  }

  listForTenant(tenant: TenantContext, query: ProjectListQuery): Promise<ProjectListResult> {
    return this.port.listForCompany(tenant.companyId, query)
  }

  listForCustomerForTenant(
    tenant: TenantContext,
    customerId: string,
    query: ProjectListQuery,
  ): Promise<ProjectListResult> {
    return this.port.listForCustomerForCompany(tenant.companyId, customerId, query)
  }

  findByIdForTenant(tenant: TenantContext, projectId: string): Promise<ProjectListItem | null> {
    return this.port.findByIdForCompany(tenant.companyId, projectId)
  }

  createForTenant(
    tenant: TenantContext,
    input: CreateProjectInput & { reference: string },
  ): Promise<ProjectListItem> {
    return this.port.createForCompany(tenant.companyId, input)
  }

  updateForTenant(
    tenant: TenantContext,
    projectId: string,
    input: UpdateProjectInput,
  ): Promise<ProjectListItem | null> {
    return this.port.updateForCompany(tenant.companyId, projectId, input)
  }

  transitionStatusForTenant(
    tenant: TenantContext,
    projectId: string,
    status: ProjectStatus,
  ): Promise<ProjectListItem | null> {
    return this.port.transitionStatusForCompany(tenant.companyId, projectId, status)
  }

  archiveForTenant(tenant: TenantContext, projectId: string): Promise<ProjectListItem | null> {
    return this.port.archiveForCompany(tenant.companyId, projectId)
  }

  restoreForTenant(tenant: TenantContext, projectId: string): Promise<ProjectListItem | null> {
    return this.port.restoreForCompany(tenant.companyId, projectId)
  }

  allocateReferenceForTenant(tenant: TenantContext, year: number): Promise<string> {
    return this.port.allocateReferenceForCompany(tenant.companyId, year)
  }
}
