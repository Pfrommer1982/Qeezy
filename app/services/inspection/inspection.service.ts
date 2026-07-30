import { InspectionError } from '~/lib/inspection/inspection.errors'
import { buildInspectionSummary } from '~/lib/inspection/inspection.calculations'
import { validateInspectionReady } from '~/lib/inspection/inspection.ready-validation'
import { canTransitionInspectionStatus } from '~/lib/inspection/inspection.status-transitions'
import { defaultInspectionTitle } from '~/lib/inspection/inspection.validation'
import type { AuditService } from '~/services/audit/audit.service'
import type { TenantAuthorizationService } from '~/services/authorization/tenant-authorization.service'
import {
  INSPECTION_ARCHIVED_EVENT,
  INSPECTION_CREATED_EVENT,
  INSPECTION_MARKED_READY_EVENT,
  INSPECTION_REOPENED_EVENT,
  INSPECTION_RESTORED_EVENT,
  INSPECTION_UPDATED_EVENT,
  type EventBus,
} from '~/services/events/event-bus'
import type { InspectionRepository } from '~/services/inspection/inspection.repository'
import type { ProjectRepository } from '~/services/project/project.repository'
import type {
  CreateInspectionAreaInput,
  CreateInspectionInput,
  CreateInspectionSurfaceInput,
  CreateSurfaceDeductionInput,
  Inspection,
  InspectionListQuery,
  InspectionListResult,
  InspectionSummary,
  ReorderInput,
  UpdateInspectionAreaInput,
  UpdateInspectionInput,
  UpdateInspectionSurfaceInput,
  UpdateSurfaceDeductionInput,
} from '~/types/inspection'
import type { TenantContext } from '~/types/tenant'
import { TenantError } from '~/lib/tenant/tenant.errors'

export class InspectionService {
  private readonly inspectionRepository: InspectionRepository
  private readonly projectRepository: ProjectRepository
  private readonly tenantAuthorization: TenantAuthorizationService
  private readonly eventBus: EventBus
  private readonly auditService: AuditService

  constructor(
    inspectionRepository: InspectionRepository,
    projectRepository: ProjectRepository,
    tenantAuthorization: TenantAuthorizationService,
    eventBus: EventBus,
    auditService: AuditService,
  ) {
    this.inspectionRepository = inspectionRepository
    this.projectRepository = projectRepository
    this.tenantAuthorization = tenantAuthorization
    this.eventBus = eventBus
    this.auditService = auditService
  }

  listInspectionsForProject(
    tenant: TenantContext,
    projectId: string,
    query: InspectionListQuery,
  ): Promise<InspectionListResult> {
    this.tenantAuthorization.require(tenant, 'inspection:read')
    return this.requireProject(tenant, projectId).then(() =>
      this.inspectionRepository.listForProjectForTenant(tenant, projectId, query),
    )
  }

  async getInspection(tenant: TenantContext, inspectionId: string): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:read')
    return this.requireInspection(tenant, inspectionId)
  }

  async createInspection(
    tenant: TenantContext,
    projectId: string,
    input: CreateInspectionInput,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:create')
    await this.requireActiveProject(tenant, projectId)

    const existingCount = await this.inspectionRepository.countForProjectForTenant(tenant, projectId)
    const title = input.title ?? defaultInspectionTitle(existingCount)

    const inspection = await this.inspectionRepository.createForProjectForTenant(tenant, projectId, {
      ...input,
      title,
    })

    this.emitInspectionEvent(INSPECTION_CREATED_EVENT, tenant, inspection)
    return inspection
  }

  async getSummary(tenant: TenantContext, inspectionId: string): Promise<InspectionSummary> {
    this.tenantAuthorization.require(tenant, 'inspection:read')
    const inspection = await this.requireInspection(tenant, inspectionId)
    return buildInspectionSummary(inspection)
  }

  async updateInspection(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
    input: UpdateInspectionInput,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.updateForTenant(
      tenant,
      inspectionId,
      expectedVersion,
      input,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async markInspectionReady(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:mark_ready')
    await this.requireActiveProjectForInspection(tenant, inspectionId)

    const existing = await this.requireInspection(tenant, inspectionId)
    if (!canTransitionInspectionStatus(existing.status, 'READY')) {
      throw InspectionError.statusTransitionInvalid(
        `Cannot transition from ${existing.status} to READY.`,
      )
    }
    validateInspectionReady(existing)

    const updated = await this.inspectionRepository.markReadyForTenant(
      tenant,
      inspectionId,
      expectedVersion,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_MARKED_READY_EVENT, tenant, inspection)
    })
  }

  async reopenInspection(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:reopen')
    await this.requireActiveProjectForInspection(tenant, inspectionId)

    const existing = await this.requireInspection(tenant, inspectionId)
    if (!canTransitionInspectionStatus(existing.status, 'REOPENED')) {
      throw InspectionError.statusTransitionInvalid(
        `Cannot transition from ${existing.status} to REOPENED.`,
      )
    }

    const updated = await this.inspectionRepository.reopenForTenant(
      tenant,
      inspectionId,
      expectedVersion,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_REOPENED_EVENT, tenant, inspection)
    })
  }

  async archiveInspection(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:archive')

    const updated = await this.inspectionRepository.archiveForTenant(
      tenant,
      inspectionId,
      expectedVersion,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_ARCHIVED_EVENT, tenant, inspection)
    })
  }

  async restoreInspection(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:restore')

    const updated = await this.inspectionRepository.restoreForTenant(
      tenant,
      inspectionId,
      expectedVersion,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_RESTORED_EVENT, tenant, inspection)
    })
  }

  async addArea(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
    input: CreateInspectionAreaInput,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.addAreaForTenant(
      tenant,
      inspectionId,
      expectedVersion,
      input,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async updateArea(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: UpdateInspectionAreaInput,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.updateAreaForTenant(
      tenant,
      inspectionId,
      areaId,
      expectedVersion,
      input,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async removeArea(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.removeAreaForTenant(
      tenant,
      inspectionId,
      areaId,
      expectedVersion,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async reorderAreas(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
    input: ReorderInput,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.reorderAreasForTenant(
      tenant,
      inspectionId,
      expectedVersion,
      input,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async addSurface(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: CreateInspectionSurfaceInput,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.addSurfaceForTenant(
      tenant,
      inspectionId,
      areaId,
      expectedVersion,
      input,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async updateSurface(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    surfaceId: string,
    expectedVersion: number,
    input: UpdateInspectionSurfaceInput,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.updateSurfaceForTenant(
      tenant,
      inspectionId,
      areaId,
      surfaceId,
      expectedVersion,
      input,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async removeSurface(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    surfaceId: string,
    expectedVersion: number,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.removeSurfaceForTenant(
      tenant,
      inspectionId,
      areaId,
      surfaceId,
      expectedVersion,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async reorderSurfaces(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: ReorderInput,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.reorderSurfacesForTenant(
      tenant,
      inspectionId,
      areaId,
      expectedVersion,
      input,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async addDeduction(
    tenant: TenantContext,
    inspectionId: string,
    surfaceId: string,
    expectedVersion: number,
    input: CreateSurfaceDeductionInput,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.addDeductionForTenant(
      tenant,
      inspectionId,
      surfaceId,
      expectedVersion,
      input,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async updateDeduction(
    tenant: TenantContext,
    inspectionId: string,
    surfaceId: string,
    deductionId: string,
    expectedVersion: number,
    input: UpdateSurfaceDeductionInput,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.updateDeductionForTenant(
      tenant,
      inspectionId,
      surfaceId,
      deductionId,
      expectedVersion,
      input,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async removeDeduction(
    tenant: TenantContext,
    inspectionId: string,
    surfaceId: string,
    deductionId: string,
    expectedVersion: number,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.removeDeductionForTenant(
      tenant,
      inspectionId,
      surfaceId,
      deductionId,
      expectedVersion,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  async reorderDeductions(
    tenant: TenantContext,
    inspectionId: string,
    surfaceId: string,
    expectedVersion: number,
    input: ReorderInput,
  ): Promise<Inspection> {
    this.tenantAuthorization.require(tenant, 'inspection:update')
    await this.requireActiveProjectForInspection(tenant, inspectionId)
    const updated = await this.inspectionRepository.reorderDeductionsForTenant(
      tenant,
      inspectionId,
      surfaceId,
      expectedVersion,
      input,
    )
    return this.requireMutationResult(updated, inspectionId, (inspection) => {
      this.emitInspectionEvent(INSPECTION_UPDATED_EVENT, tenant, inspection)
    })
  }

  private async requireProject(tenant: TenantContext, projectId: string) {
    const project = await this.projectRepository.findByIdForTenant(tenant, projectId)
    if (!project) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }
    return project
  }

  private async requireActiveProject(tenant: TenantContext, projectId: string) {
    const project = await this.requireProject(tenant, projectId)
    if (project.archivedAt) {
      throw InspectionError.projectArchived()
    }
    return project
  }

  private async requireActiveProjectForInspection(tenant: TenantContext, inspectionId: string) {
    const inspection = await this.requireInspection(tenant, inspectionId)
    await this.requireActiveProject(tenant, inspection.projectId)
    return inspection
  }

  private async requireInspection(tenant: TenantContext, inspectionId: string): Promise<Inspection> {
    const inspection = await this.inspectionRepository.findByIdForTenant(tenant, inspectionId)
    if (!inspection) {
      throw InspectionError.notFound()
    }
    return inspection
  }

  private requireMutationResult(
    result: Inspection | null,
    _inspectionId: string,
    // eslint-disable-next-line no-unused-vars -- callback receives the mutated inspection
    onSuccess: (inspection: Inspection) => void,
  ): Inspection {
    if (!result) {
      throw InspectionError.notFound()
    }
    onSuccess(result)
    return result
  }

  private emitInspectionEvent(event: string, tenant: TenantContext, inspection: Inspection): void {
    const payload = {
      companyId: tenant.companyId,
      userId: tenant.userId,
      inspectionId: inspection.id,
      projectId: inspection.projectId,
      recordedAt: new Date().toISOString(),
    }
    this.eventBus.emit(event, payload)
    this.auditService.append(event, payload)
  }
}
