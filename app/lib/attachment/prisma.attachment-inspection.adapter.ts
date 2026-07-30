import type {
  AttachmentInspectionPort,
  AttachmentOwnerVerification,
} from '~/lib/attachment/attachment.port'
import type { Attachment } from '~/types/attachment'

export class PrismaAttachmentInspectionAdapter implements AttachmentInspectionPort {
  /* eslint-disable no-unused-vars -- constructor injection */
  constructor(private readonly prisma: import('~/generated/prisma').PrismaClient) {}
  /* eslint-enable no-unused-vars */

  async verifyInspectionForAttachment(
    companyId: string,
    inspectionId: string,
  ): Promise<AttachmentOwnerVerification | null> {
    const inspection = await this.prisma.inspection.findFirst({
      where: { id: inspectionId, companyId },
      include: { project: { select: { archivedAt: true } } },
    })

    if (!inspection) {
      return null
    }

    return {
      inspectionId: inspection.id,
      projectArchivedAt: inspection.project.archivedAt,
      inspectionArchivedAt: inspection.archivedAt,
    }
  }

  async verifyAreaForAttachment(
    companyId: string,
    inspectionId: string,
    areaId: string,
  ): Promise<AttachmentOwnerVerification | null> {
    const area = await this.prisma.inspectionArea.findFirst({
      where: { id: areaId, companyId, inspectionId },
      include: {
        inspection: {
          include: { project: { select: { archivedAt: true } } },
        },
      },
    })

    if (!area) {
      return null
    }

    return {
      inspectionId: area.inspectionId,
      projectArchivedAt: area.inspection.project.archivedAt,
      inspectionArchivedAt: area.inspection.archivedAt,
    }
  }

  async verifySurfaceForAttachment(
    companyId: string,
    inspectionId: string,
    areaId: string,
    surfaceId: string,
  ): Promise<AttachmentOwnerVerification | null> {
    const surface = await this.prisma.inspectionSurface.findFirst({
      where: {
        id: surfaceId,
        companyId,
        inspectionAreaId: areaId,
        area: { inspectionId },
      },
      include: {
        area: {
          include: {
            inspection: {
              include: { project: { select: { archivedAt: true } } },
            },
          },
        },
      },
    })

    if (!surface) {
      return null
    }

    return {
      inspectionId: surface.area.inspectionId,
      projectArchivedAt: surface.area.inspection.project.archivedAt,
      inspectionArchivedAt: surface.area.inspection.archivedAt,
    }
  }

  async resolveInspectionIdForAttachment(
    companyId: string,
    attachment: Attachment,
  ): Promise<string | null> {
    if (attachment.inspectionId) {
      return attachment.inspectionId
    }

    if (attachment.inspectionAreaId) {
      const area = await this.prisma.inspectionArea.findFirst({
        where: { id: attachment.inspectionAreaId, companyId },
        select: { inspectionId: true },
      })
      return area?.inspectionId ?? null
    }

    if (attachment.inspectionSurfaceId) {
      const surface = await this.prisma.inspectionSurface.findFirst({
        where: { id: attachment.inspectionSurfaceId, companyId },
        include: { area: { select: { inspectionId: true } } },
      })
      return surface?.area.inspectionId ?? null
    }

    return null
  }
}
