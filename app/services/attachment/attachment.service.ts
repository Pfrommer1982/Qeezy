import { AttachmentError } from '~/lib/attachment/attachment.errors'
import { extensionFromFilename } from '~/lib/attachment/attachment.mime'
import {
  assertStoragePathMatchesOwner,
  buildAttachmentStoragePath,
  type AttachmentOwnerContext,
} from '~/lib/attachment/attachment.path'
import type { AttachmentInspectionPort } from '~/lib/attachment/attachment.port'
import { resolveAttachmentOwnerFields } from '~/lib/attachment/attachment.validation'
import type { StoragePort } from '~/lib/storage/storage.port'
import type { AuditService } from '~/services/audit/audit.service'
import type { TenantAuthorizationService } from '~/services/authorization/tenant-authorization.service'
import type { AttachmentRepository } from '~/services/attachment/attachment.repository'
import {
  ATTACHMENT_ARCHIVED_EVENT,
  ATTACHMENT_RESTORED_EVENT,
  ATTACHMENT_UPDATED_EVENT,
  ATTACHMENT_UPLOADED_EVENT,
  type EventBus,
} from '~/services/events/event-bus'
import type {
  Attachment,
  AttachmentListQuery,
  AttachmentSignedUrlResponse,
  AttachmentUploadResponse,
  CompleteAttachmentUploadInput,
  CreateAttachmentUploadInput,
  UpdateAttachmentInput,
} from '~/types/attachment'
import { toAttachmentResponse } from '~/types/attachment'
import type { TenantContext } from '~/types/tenant'
import { randomBytes } from 'node:crypto'

export class AttachmentService {
  /* eslint-disable no-unused-vars -- constructor injection fields */
  constructor(
    private readonly attachmentRepository: AttachmentRepository,
    private readonly inspectionPort: AttachmentInspectionPort,
    private readonly storage: StoragePort,
    private readonly tenantAuthorization: TenantAuthorizationService,
    private readonly eventBus: EventBus,
    private readonly auditService: AuditService,
  ) {}
  /* eslint-enable no-unused-vars */

  async listAttachments(
    tenant: TenantContext,
    inspectionId: string,
    query: AttachmentListQuery,
  ): Promise<Attachment[]> {
    this.tenantAuthorization.require(tenant, 'inspection_attachment:read')
    await this.requireReadableInspection(tenant, inspectionId)
    return this.attachmentRepository.listForInspectionForTenant(tenant, inspectionId, query)
  }

  async getAttachment(tenant: TenantContext, attachmentId: string): Promise<Attachment> {
    this.tenantAuthorization.require(tenant, 'inspection_attachment:read')
    return this.requireAttachment(tenant, attachmentId)
  }

  async createUpload(
    tenant: TenantContext,
    inspectionId: string,
    input: CreateAttachmentUploadInput,
  ): Promise<AttachmentUploadResponse> {
    this.tenantAuthorization.require(tenant, 'inspection_attachment:create')
    await this.verifyUploadOwner(tenant, inspectionId, input)

    const attachmentId = createAttachmentId()
    const fileExtension = extensionFromFilename(input.originalFilename)
    const ownerContext: AttachmentOwnerContext = {
      companyId: tenant.companyId,
      inspectionId,
      inspectionAreaId: input.inspectionAreaId ?? null,
      inspectionSurfaceId: input.inspectionSurfaceId ?? null,
    }
    const storagePath = buildAttachmentStoragePath(ownerContext, attachmentId, fileExtension)
    const ownerFields = resolveAttachmentOwnerFields(
      inspectionId,
      input.inspectionAreaId ?? null,
      input.inspectionSurfaceId ?? null,
    )
    const sortOrder = await this.attachmentRepository.countForInspectionForTenant(
      tenant,
      inspectionId,
    )

    const attachment = await this.attachmentRepository.createForTenant(tenant, {
      id: attachmentId,
      storagePath,
      originalFilename: input.originalFilename,
      mimeType: input.mimeType,
      fileExtension,
      fileSize: input.fileSize,
      uploadedByUserId: tenant.userId,
      caption: input.caption ?? null,
      sortOrder,
      inspectionId: ownerFields.inspectionId,
      inspectionAreaId: ownerFields.inspectionAreaId,
      inspectionSurfaceId: ownerFields.inspectionSurfaceId,
    })

    const signedUpload = await this.storage.createSignedUploadUrl(storagePath)

    return {
      attachment: toAttachmentResponse(attachment),
      uploadUrl: signedUpload.signedUrl,
      uploadToken: signedUpload.token,
    }
  }

  async completeUpload(
    tenant: TenantContext,
    attachmentId: string,
    input: CompleteAttachmentUploadInput,
  ): Promise<Attachment> {
    this.tenantAuthorization.require(tenant, 'inspection_attachment:create')
    const attachment = await this.requireAttachment(tenant, attachmentId)

    if (attachment.uploadCompletedAt) {
      throw new AttachmentError('ATTACHMENT_UPLOAD_ALREADY_COMPLETE', undefined, 409)
    }

    const exists = await this.storage.objectExists(attachment.storagePath)
    if (!exists) {
      throw new AttachmentError('ATTACHMENT_UPLOAD_INCOMPLETE', undefined, 409)
    }

    const storedSize = await this.storage.getObjectSize(attachment.storagePath)
    if (storedSize !== null && storedSize !== attachment.fileSize) {
      throw AttachmentError.validation('Uploaded file size does not match declared size.')
    }

    const updated = await this.attachmentRepository.updateForTenant(tenant, attachmentId, {
      uploadCompletedAt: new Date(),
      imageWidth: input.imageWidth ?? null,
      imageHeight: input.imageHeight ?? null,
    })

    this.emitAttachmentEvent(ATTACHMENT_UPLOADED_EVENT, tenant, updated)
    return updated
  }

  async updateAttachment(
    tenant: TenantContext,
    attachmentId: string,
    input: UpdateAttachmentInput,
  ): Promise<Attachment> {
    this.tenantAuthorization.require(tenant, 'inspection_attachment:update')
    const existing = await this.requireCompletedAttachment(tenant, attachmentId)

    const updated = await this.attachmentRepository.updateForTenant(tenant, attachmentId, {
      caption: input.caption !== undefined ? input.caption : undefined,
      sortOrder: input.sortOrder !== undefined ? input.sortOrder : undefined,
    })

    this.emitAttachmentEvent(ATTACHMENT_UPDATED_EVENT, tenant, updated, existing.inspectionId)
    return updated
  }

  async archiveAttachment(tenant: TenantContext, attachmentId: string): Promise<Attachment> {
    this.tenantAuthorization.require(tenant, 'inspection_attachment:archive')
    const existing = await this.requireCompletedAttachment(tenant, attachmentId)

    if (existing.archivedAt) {
      throw new AttachmentError('ATTACHMENT_ALREADY_ARCHIVED', undefined, 409)
    }

    const updated = await this.attachmentRepository.archiveForTenant(tenant, attachmentId)
    this.emitAttachmentEvent(ATTACHMENT_ARCHIVED_EVENT, tenant, updated)
    return updated
  }

  async restoreAttachment(tenant: TenantContext, attachmentId: string): Promise<Attachment> {
    this.tenantAuthorization.require(tenant, 'inspection_attachment:restore')
    const existing = await this.requireAttachment(tenant, attachmentId)

    if (!existing.archivedAt) {
      throw new AttachmentError('ATTACHMENT_NOT_ARCHIVED', undefined, 409)
    }

    const updated = await this.attachmentRepository.restoreForTenant(tenant, attachmentId)
    this.emitAttachmentEvent(ATTACHMENT_RESTORED_EVENT, tenant, updated)
    return updated
  }

  async getSignedUrl(
    tenant: TenantContext,
    attachmentId: string,
  ): Promise<AttachmentSignedUrlResponse> {
    this.tenantAuthorization.require(tenant, 'inspection_attachment:read')
    const attachment = await this.requireCompletedAttachment(tenant, attachmentId)

    const signed = await this.storage.createSignedDownloadUrl(attachment.storagePath)
    return {
      signedUrl: signed.signedUrl,
      expiresAt: signed.expiresAt.toISOString(),
    }
  }

  private async requireAttachment(tenant: TenantContext, attachmentId: string): Promise<Attachment> {
    const attachment = await this.attachmentRepository.findByIdForTenant(tenant, attachmentId)
    if (!attachment) {
      throw AttachmentError.notFound()
    }

    const inspectionId = await this.inspectionPort.resolveInspectionIdForAttachment(
      tenant.companyId,
      attachment,
    )
    if (!inspectionId) {
      throw AttachmentError.notFound()
    }

    await this.requireReadableInspection(tenant, inspectionId)
    assertStoragePathMatchesOwner(
      attachment.storagePath,
      this.buildOwnerContextFromAttachment(inspectionId, attachment),
      attachment.id,
      attachment.fileExtension,
    )

    return attachment
  }

  private async requireCompletedAttachment(
    tenant: TenantContext,
    attachmentId: string,
  ): Promise<Attachment> {
    const attachment = await this.requireAttachment(tenant, attachmentId)
    if (!attachment.uploadCompletedAt) {
      throw new AttachmentError('ATTACHMENT_UPLOAD_INCOMPLETE', undefined, 409)
    }
    return attachment
  }

  private async requireReadableInspection(
    tenant: TenantContext,
    inspectionId: string,
  ): Promise<void> {
    const verification = await this.inspectionPort.verifyInspectionForAttachment(
      tenant.companyId,
      inspectionId,
    )
    if (!verification) {
      throw new AttachmentError('ATTACHMENT_INSPECTION_NOT_FOUND', undefined, 404)
    }
  }

  private async requireAccessibleInspection(
    tenant: TenantContext,
    inspectionId: string,
  ): Promise<void> {
    const verification = await this.inspectionPort.verifyInspectionForAttachment(
      tenant.companyId,
      inspectionId,
    )
    if (!verification) {
      throw new AttachmentError('ATTACHMENT_INSPECTION_NOT_FOUND', undefined, 404)
    }
    this.assertInspectionAccessible(verification)
  }

  private async verifyUploadOwner(
    tenant: TenantContext,
    inspectionId: string,
    input: CreateAttachmentUploadInput,
  ): Promise<void> {
    if (input.inspectionSurfaceId) {
      if (!input.inspectionAreaId) {
        throw AttachmentError.validation('Surface attachments require an inspection area id.')
      }

      const verification = await this.inspectionPort.verifySurfaceForAttachment(
        tenant.companyId,
        inspectionId,
        input.inspectionAreaId,
        input.inspectionSurfaceId,
      )
      if (!verification) {
        throw new AttachmentError('ATTACHMENT_SURFACE_NOT_FOUND', undefined, 404)
      }
      this.assertInspectionAccessible(verification)
      return
    }

    if (input.inspectionAreaId) {
      const verification = await this.inspectionPort.verifyAreaForAttachment(
        tenant.companyId,
        inspectionId,
        input.inspectionAreaId,
      )
      if (!verification) {
        throw new AttachmentError('ATTACHMENT_AREA_NOT_FOUND', undefined, 404)
      }
      this.assertInspectionAccessible(verification)
      return
    }

    await this.requireAccessibleInspection(tenant, inspectionId)
  }

  private assertInspectionAccessible(verification: {
    projectArchivedAt: Date | null
    inspectionArchivedAt: Date | null
  }): void {
    if (verification.projectArchivedAt) {
      throw new AttachmentError('ATTACHMENT_PROJECT_ARCHIVED', undefined, 409)
    }
    if (verification.inspectionArchivedAt) {
      throw new AttachmentError('ATTACHMENT_INSPECTION_ARCHIVED', undefined, 409)
    }
  }

  private buildOwnerContextFromAttachment(
    inspectionId: string,
    attachment: Attachment,
  ): AttachmentOwnerContext {
    return {
      companyId: attachment.companyId,
      inspectionId,
      inspectionAreaId: attachment.inspectionAreaId,
      inspectionSurfaceId: attachment.inspectionSurfaceId,
    }
  }

  private emitAttachmentEvent(
    eventName: string,
    tenant: TenantContext,
    attachment: Attachment,
    inspectionIdOverride?: string | null,
  ): void {
    const payload = {
      companyId: tenant.companyId,
      userId: tenant.userId,
      attachmentId: attachment.id,
      inspectionId: inspectionIdOverride ?? attachment.inspectionId,
      recordedAt: new Date().toISOString(),
    }
    this.eventBus.emit(eventName, payload)
    this.auditService.append(eventName, payload)
  }
}

function createAttachmentId(): string {
  return `cl_${randomBytes(16).toString('base64url')}`
}
