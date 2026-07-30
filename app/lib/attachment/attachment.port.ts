/* eslint-disable no-unused-vars -- Port method signatures document parameter intent */
import type { Prisma, InspectionAttachment as PrismaAttachment } from '~/generated/prisma'
import type { Attachment, AttachmentListQuery } from '~/types/attachment'

export interface AttachmentPort {
  createForCompany(
    companyId: string,
    data: import('~/generated/prisma').Prisma.InspectionAttachmentUncheckedCreateInput,
  ): Promise<Attachment>
  findByIdForCompany(companyId: string, id: string): Promise<Attachment | null>
  listForInspectionForCompany(
    companyId: string,
    inspectionId: string,
    query: AttachmentListQuery,
  ): Promise<Attachment[]>
  updateForCompany(
    companyId: string,
    id: string,
    data: Prisma.InspectionAttachmentUpdateInput,
  ): Promise<Attachment>
  archiveForCompany(companyId: string, id: string): Promise<Attachment>
  restoreForCompany(companyId: string, id: string): Promise<Attachment>
  countForInspectionForCompany(companyId: string, inspectionId: string): Promise<number>
}

export function mapPrismaAttachment(record: PrismaAttachment): Attachment {
  return {
    id: record.id,
    companyId: record.companyId,
    inspectionId: record.inspectionId,
    inspectionAreaId: record.inspectionAreaId,
    inspectionSurfaceId: record.inspectionSurfaceId,
    storagePath: record.storagePath,
    originalFilename: record.originalFilename,
    mimeType: record.mimeType,
    fileExtension: record.fileExtension,
    fileSize: record.fileSize,
    imageWidth: record.imageWidth,
    imageHeight: record.imageHeight,
    uploadedByUserId: record.uploadedByUserId,
    caption: record.caption,
    sortOrder: record.sortOrder,
    uploadCompletedAt: record.uploadCompletedAt,
    archivedAt: record.archivedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

export interface AttachmentOwnerVerification {
  inspectionId: string
  projectArchivedAt: Date | null
  inspectionArchivedAt: Date | null
}

export interface AttachmentInspectionPort {
  verifyInspectionForAttachment(
    companyId: string,
    inspectionId: string,
  ): Promise<AttachmentOwnerVerification | null>
  verifyAreaForAttachment(
    companyId: string,
    inspectionId: string,
    areaId: string,
  ): Promise<AttachmentOwnerVerification | null>
  verifySurfaceForAttachment(
    companyId: string,
    inspectionId: string,
    areaId: string,
    surfaceId: string,
  ): Promise<AttachmentOwnerVerification | null>
  resolveInspectionIdForAttachment(
    companyId: string,
    attachment: Attachment,
  ): Promise<string | null>
}
