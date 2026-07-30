import type { AttachmentPort } from '~/lib/attachment/attachment.port'
import type { TenantContext } from '~/types/tenant'
import type { Attachment, AttachmentListQuery } from '~/types/attachment'
import type { Prisma } from '~/generated/prisma'

export class AttachmentRepository {
  /* eslint-disable no-unused-vars -- constructor injection */
  constructor(private readonly port: AttachmentPort) {}
  /* eslint-enable no-unused-vars */

  createForTenant(
    tenant: TenantContext,
    data: Prisma.InspectionAttachmentUncheckedCreateInput,
  ): Promise<Attachment> {
    return this.port.createForCompany(tenant.companyId, {
      ...data,
      companyId: tenant.companyId,
    })
  }

  findByIdForTenant(tenant: TenantContext, id: string): Promise<Attachment | null> {
    return this.port.findByIdForCompany(tenant.companyId, id)
  }

  listForInspectionForTenant(
    tenant: TenantContext,
    inspectionId: string,
    query: AttachmentListQuery,
  ): Promise<Attachment[]> {
    return this.port.listForInspectionForCompany(tenant.companyId, inspectionId, query)
  }

  updateForTenant(
    tenant: TenantContext,
    id: string,
    data: Prisma.InspectionAttachmentUpdateInput,
  ): Promise<Attachment> {
    return this.port.updateForCompany(tenant.companyId, id, data)
  }

  archiveForTenant(tenant: TenantContext, id: string): Promise<Attachment> {
    return this.port.archiveForCompany(tenant.companyId, id)
  }

  restoreForTenant(tenant: TenantContext, id: string): Promise<Attachment> {
    return this.port.restoreForCompany(tenant.companyId, id)
  }

  countForInspectionForTenant(tenant: TenantContext, inspectionId: string): Promise<number> {
    return this.port.countForInspectionForCompany(tenant.companyId, inspectionId)
  }
}
