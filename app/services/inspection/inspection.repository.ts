import type { InspectionPort } from '~/lib/inspection/inspection.port'
import type {
  CreateInspectionAreaInput,
  CreateInspectionInput,
  CreateInspectionSurfaceInput,
  CreateSurfaceDeductionInput,
  Inspection,
  InspectionListQuery,
  InspectionListResult,
  ReorderInput,
  UpdateInspectionAreaInput,
  UpdateInspectionInput,
  UpdateInspectionSurfaceInput,
  UpdateSurfaceDeductionInput,
} from '~/types/inspection'
import type { TenantContext } from '~/types/tenant'

export class InspectionRepository {
  private readonly port: InspectionPort

  constructor(port: InspectionPort) {
    this.port = port
  }

  listForProjectForTenant(
    tenant: TenantContext,
    projectId: string,
    query: InspectionListQuery,
  ): Promise<InspectionListResult> {
    return this.port.listForProjectForCompany(tenant.companyId, projectId, query)
  }

  countForProjectForTenant(tenant: TenantContext, projectId: string): Promise<number> {
    return this.port.countForProjectForCompany(tenant.companyId, projectId)
  }

  findByIdForTenant(tenant: TenantContext, inspectionId: string): Promise<Inspection | null> {
    return this.port.findAggregateByIdForCompany(tenant.companyId, inspectionId)
  }

  createForProjectForTenant(
    tenant: TenantContext,
    projectId: string,
    input: CreateInspectionInput & { title: string },
  ): Promise<Inspection> {
    return this.port.createForProjectForCompany(tenant.companyId, projectId, input)
  }

  updateForTenant(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
    input: UpdateInspectionInput,
  ): Promise<Inspection | null> {
    return this.port.updateForCompany(tenant.companyId, inspectionId, expectedVersion, input)
  }

  markReadyForTenant(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection | null> {
    return this.port.markReadyForCompany(tenant.companyId, inspectionId, expectedVersion)
  }

  reopenForTenant(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection | null> {
    return this.port.reopenForCompany(tenant.companyId, inspectionId, expectedVersion)
  }

  archiveForTenant(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection | null> {
    return this.port.archiveForCompany(tenant.companyId, inspectionId, expectedVersion)
  }

  restoreForTenant(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection | null> {
    return this.port.restoreForCompany(tenant.companyId, inspectionId, expectedVersion)
  }

  addAreaForTenant(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
    input: CreateInspectionAreaInput,
  ): Promise<Inspection | null> {
    return this.port.addAreaForCompany(tenant.companyId, inspectionId, expectedVersion, input)
  }

  updateAreaForTenant(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: UpdateInspectionAreaInput,
  ): Promise<Inspection | null> {
    return this.port.updateAreaForCompany(
      tenant.companyId,
      inspectionId,
      areaId,
      expectedVersion,
      input,
    )
  }

  removeAreaForTenant(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
  ): Promise<Inspection | null> {
    return this.port.removeAreaForCompany(tenant.companyId, inspectionId, areaId, expectedVersion)
  }

  reorderAreasForTenant(
    tenant: TenantContext,
    inspectionId: string,
    expectedVersion: number,
    input: ReorderInput,
  ): Promise<Inspection | null> {
    return this.port.reorderAreasForCompany(tenant.companyId, inspectionId, expectedVersion, input)
  }

  addSurfaceForTenant(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: CreateInspectionSurfaceInput,
  ): Promise<Inspection | null> {
    return this.port.addSurfaceForCompany(
      tenant.companyId,
      inspectionId,
      areaId,
      expectedVersion,
      input,
    )
  }

  updateSurfaceForTenant(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    surfaceId: string,
    expectedVersion: number,
    input: UpdateInspectionSurfaceInput,
  ): Promise<Inspection | null> {
    return this.port.updateSurfaceForCompany(
      tenant.companyId,
      inspectionId,
      areaId,
      surfaceId,
      expectedVersion,
      input,
    )
  }

  removeSurfaceForTenant(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    surfaceId: string,
    expectedVersion: number,
  ): Promise<Inspection | null> {
    return this.port.removeSurfaceForCompany(
      tenant.companyId,
      inspectionId,
      areaId,
      surfaceId,
      expectedVersion,
    )
  }

  reorderSurfacesForTenant(
    tenant: TenantContext,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: ReorderInput,
  ): Promise<Inspection | null> {
    return this.port.reorderSurfacesForCompany(
      tenant.companyId,
      inspectionId,
      areaId,
      expectedVersion,
      input,
    )
  }

  addDeductionForTenant(
    tenant: TenantContext,
    inspectionId: string,
    surfaceId: string,
    expectedVersion: number,
    input: CreateSurfaceDeductionInput,
  ): Promise<Inspection | null> {
    return this.port.addDeductionForCompany(
      tenant.companyId,
      inspectionId,
      surfaceId,
      expectedVersion,
      input,
    )
  }

  updateDeductionForTenant(
    tenant: TenantContext,
    inspectionId: string,
    surfaceId: string,
    deductionId: string,
    expectedVersion: number,
    input: UpdateSurfaceDeductionInput,
  ): Promise<Inspection | null> {
    return this.port.updateDeductionForCompany(
      tenant.companyId,
      inspectionId,
      surfaceId,
      deductionId,
      expectedVersion,
      input,
    )
  }

  removeDeductionForTenant(
    tenant: TenantContext,
    inspectionId: string,
    surfaceId: string,
    deductionId: string,
    expectedVersion: number,
  ): Promise<Inspection | null> {
    return this.port.removeDeductionForCompany(
      tenant.companyId,
      inspectionId,
      surfaceId,
      deductionId,
      expectedVersion,
    )
  }

  reorderDeductionsForTenant(
    tenant: TenantContext,
    inspectionId: string,
    surfaceId: string,
    expectedVersion: number,
    input: ReorderInput,
  ): Promise<Inspection | null> {
    return this.port.reorderDeductionsForCompany(
      tenant.companyId,
      inspectionId,
      surfaceId,
      expectedVersion,
      input,
    )
  }
}
