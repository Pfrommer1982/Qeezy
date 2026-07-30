import type { Prisma } from '~/generated/prisma'
import { mapPrismaAttachment, type AttachmentPort } from '~/lib/attachment/attachment.port'
import type { Attachment, AttachmentListQuery } from '~/types/attachment'

export class PrismaAttachmentAdapter implements AttachmentPort {
  /* eslint-disable no-unused-vars -- constructor injection */
  constructor(private readonly prisma: import('~/generated/prisma').PrismaClient) {}
  /* eslint-enable no-unused-vars */

  async createForCompany(
    companyId: string,
    data: Prisma.InspectionAttachmentUncheckedCreateInput,
  ): Promise<Attachment> {
    const record = await this.prisma.inspectionAttachment.create({
      data: {
        ...data,
        companyId,
      },
    })
    return mapPrismaAttachment(record)
  }

  async findByIdForCompany(companyId: string, id: string): Promise<Attachment | null> {
    const record = await this.prisma.inspectionAttachment.findFirst({
      where: { id, companyId },
    })
    return record ? mapPrismaAttachment(record) : null
  }

  async listForInspectionForCompany(
    companyId: string,
    inspectionId: string,
    query: AttachmentListQuery,
  ): Promise<Attachment[]> {
    const archived = query.archived ?? 'active'
    const records = await this.prisma.inspectionAttachment.findMany({
      where: {
        companyId,
        uploadCompletedAt: { not: null },
        AND: [
          buildArchivedFilter(archived),
          buildOwnerScopeFilter(inspectionId, query),
        ],
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    })
    return records.map(mapPrismaAttachment)
  }

  async updateForCompany(
    companyId: string,
    id: string,
    data: Parameters<AttachmentPort['updateForCompany']>[2],
  ): Promise<Attachment> {
    const record = await this.prisma.inspectionAttachment.update({
      where: { id, companyId },
      data,
    })
    return mapPrismaAttachment(record)
  }

  async archiveForCompany(companyId: string, id: string): Promise<Attachment> {
    const record = await this.prisma.inspectionAttachment.update({
      where: { id, companyId },
      data: { archivedAt: new Date() },
    })
    return mapPrismaAttachment(record)
  }

  async restoreForCompany(companyId: string, id: string): Promise<Attachment> {
    const record = await this.prisma.inspectionAttachment.update({
      where: { id, companyId },
      data: { archivedAt: null },
    })
    return mapPrismaAttachment(record)
  }

  async countForInspectionForCompany(companyId: string, inspectionId: string): Promise<number> {
    return this.prisma.inspectionAttachment.count({
      where: {
        companyId,
        OR: [
          { inspectionId },
          { area: { inspectionId } },
          { surface: { area: { inspectionId } } },
        ],
      },
    })
  }
}

function buildArchivedFilter(archived: NonNullable<AttachmentListQuery['archived']>) {
  if (archived === 'archived') {
    return { archivedAt: { not: null } }
  }
  if (archived === 'all') {
    return {}
  }
  return { archivedAt: null }
}

function buildOwnerScopeFilter(inspectionId: string, query: AttachmentListQuery) {
  const ownerType = query.ownerType ?? 'all'

  if (query.inspectionSurfaceId) {
    return { inspectionSurfaceId: query.inspectionSurfaceId }
  }

  if (query.inspectionAreaId) {
    return { inspectionAreaId: query.inspectionAreaId }
  }

  if (ownerType === 'inspection') {
    return { inspectionId }
  }

  if (ownerType === 'area') {
    return { inspectionAreaId: { not: null }, area: { inspectionId } }
  }

  if (ownerType === 'surface') {
    return { inspectionSurfaceId: { not: null }, surface: { area: { inspectionId } } }
  }

  return {
    OR: [
      { inspectionId },
      { area: { inspectionId } },
      { surface: { area: { inspectionId } } },
    ],
  }
}
