import { AttachmentError } from '~/lib/attachment/attachment.errors'
import { extensionFromFilename } from '~/lib/attachment/attachment.mime'
import {
  buildAttachmentStoragePath,
  type AttachmentOwnerContext,
} from '~/lib/attachment/attachment.path'
import { resolveAttachmentOwnerFields } from '~/lib/attachment/attachment.validation'
import { getInMemoryStorageAdapter } from '~/lib/storage/in-memory.storage.adapter'
import { getE2eMockInspectionById } from './e2e-inspections'
import type {
  Attachment,
  AttachmentListQuery,
  CompleteAttachmentUploadInput,
  CreateAttachmentUploadInput,
  UpdateAttachmentInput,
} from '~/types/attachment'
import { toAttachmentResponse } from '~/types/attachment'
import { randomBytes } from 'node:crypto'

const E2E_COMPANY_ID = 'e2e-company-id'
const E2E_USER_ID = 'e2e-user-id'
const FIXED_NOW = new Date('2026-07-30T12:00:00.000Z')

const e2eAttachments = new Map<string, Attachment>()

function createE2eAttachmentId(): string {
  return `cl_e2e_attachment_${String(e2eAttachments.size + 1).padStart(2, '0')}`
}

function cloneAttachment(attachment: Attachment): Attachment {
  return {
    ...attachment,
    uploadCompletedAt: attachment.uploadCompletedAt
      ? new Date(attachment.uploadCompletedAt)
      : null,
    archivedAt: attachment.archivedAt ? new Date(attachment.archivedAt) : null,
    createdAt: new Date(attachment.createdAt),
    updatedAt: new Date(attachment.updatedAt),
  }
}

function resolveInspectionId(attachment: Attachment): string | null {
  if (attachment.inspectionId) {
    return attachment.inspectionId
  }

  if (attachment.inspectionAreaId) {
    for (const inspection of listAllE2eInspectionIds()) {
      const data = getE2eMockInspectionById(inspection)
      if (data?.areas.some((area) => area.id === attachment.inspectionAreaId)) {
        return inspection
      }
    }
  }

  if (attachment.inspectionSurfaceId) {
    for (const inspection of listAllE2eInspectionIds()) {
      const data = getE2eMockInspectionById(inspection)
      const found = data?.areas.some((area) =>
        area.surfaces.some((surface) => surface.id === attachment.inspectionSurfaceId),
      )
      if (found) {
        return inspection
      }
    }
  }

  return null
}

function listAllE2eInspectionIds(): string[] {
  return [
    'cl_e2e_inspection01',
    ...Array.from(e2eAttachments.values())
      .map((attachment) => resolveInspectionId(attachment))
      .filter((id): id is string => Boolean(id)),
  ]
}

function verifyInspectionAccessible(inspectionId: string): void {
  const inspection = getE2eMockInspectionById(inspectionId)
  if (!inspection) {
    throw new AttachmentError('ATTACHMENT_INSPECTION_NOT_FOUND', undefined, 404)
  }
  if (inspection.archivedAt) {
    throw new AttachmentError('ATTACHMENT_INSPECTION_ARCHIVED', undefined, 409)
  }
}

function verifyOwner(
  inspectionId: string,
  input: CreateAttachmentUploadInput,
): AttachmentOwnerContext {
  verifyInspectionAccessible(inspectionId)
  const inspection = getE2eMockInspectionById(inspectionId)
  if (!inspection) {
    throw new AttachmentError('ATTACHMENT_INSPECTION_NOT_FOUND', undefined, 404)
  }

  if (input.inspectionSurfaceId) {
    if (!input.inspectionAreaId) {
      throw AttachmentError.validation('Surface attachments require an inspection area id.')
    }
    const area = inspection.areas.find((item) => item.id === input.inspectionAreaId)
    const surface = area?.surfaces.find((item) => item.id === input.inspectionSurfaceId)
    if (!area || !surface) {
      throw new AttachmentError('ATTACHMENT_SURFACE_NOT_FOUND', undefined, 404)
    }
    return {
      companyId: E2E_COMPANY_ID,
      inspectionId,
      inspectionAreaId: input.inspectionAreaId,
      inspectionSurfaceId: input.inspectionSurfaceId,
    }
  }

  if (input.inspectionAreaId) {
    const area = inspection.areas.find((item) => item.id === input.inspectionAreaId)
    if (!area) {
      throw new AttachmentError('ATTACHMENT_AREA_NOT_FOUND', undefined, 404)
    }
    return {
      companyId: E2E_COMPANY_ID,
      inspectionId,
      inspectionAreaId: input.inspectionAreaId,
      inspectionSurfaceId: null,
    }
  }

  return {
    companyId: E2E_COMPANY_ID,
    inspectionId,
    inspectionAreaId: null,
    inspectionSurfaceId: null,
  }
}

export function resetE2eAttachmentsForTests(): void {
  e2eAttachments.clear()
}

export function createE2eMockAttachmentUpload(
  inspectionId: string,
  input: CreateAttachmentUploadInput,
) {
  const owner = verifyOwner(inspectionId, input)
  const attachmentId = createE2eAttachmentId()
  const fileExtension = extensionFromFilename(input.originalFilename)
  const storagePath = buildAttachmentStoragePath(owner, attachmentId, fileExtension)
  const ownerFields = resolveAttachmentOwnerFields(
    inspectionId,
    input.inspectionAreaId ?? null,
    input.inspectionSurfaceId ?? null,
  )

  const attachment: Attachment = {
    id: attachmentId,
    companyId: E2E_COMPANY_ID,
    inspectionId: ownerFields.inspectionId,
    inspectionAreaId: ownerFields.inspectionAreaId,
    inspectionSurfaceId: ownerFields.inspectionSurfaceId,
    storagePath,
    originalFilename: input.originalFilename,
    mimeType: input.mimeType,
    fileExtension,
    fileSize: input.fileSize,
    imageWidth: null,
    imageHeight: null,
    uploadedByUserId: E2E_USER_ID,
    caption: input.caption ?? null,
    sortOrder: e2eAttachments.size,
    uploadCompletedAt: null,
    archivedAt: null,
    createdAt: FIXED_NOW,
    updatedAt: FIXED_NOW,
  }

  e2eAttachments.set(attachmentId, attachment)

  return {
    attachment: toAttachmentResponse(cloneAttachment(attachment)),
    uploadUrl: `/api/e2e/storage/upload?path=${encodeURIComponent(storagePath)}`,
    uploadToken: `e2e-token-${storagePath}`,
  }
}

export async function completeE2eMockAttachmentUpload(
  attachmentId: string,
  input: CompleteAttachmentUploadInput,
) {
  const attachment = e2eAttachments.get(attachmentId)
  if (!attachment) {
    throw AttachmentError.notFound()
  }

  if (attachment.uploadCompletedAt) {
    throw new AttachmentError('ATTACHMENT_UPLOAD_ALREADY_COMPLETE', undefined, 409)
  }

  const storage = getInMemoryStorageAdapter()
  if (!(await storage.objectExists(attachment.storagePath))) {
    throw new AttachmentError('ATTACHMENT_UPLOAD_INCOMPLETE', undefined, 409)
  }

  const updated: Attachment = {
    ...attachment,
    uploadCompletedAt: FIXED_NOW,
    imageWidth: input.imageWidth ?? null,
    imageHeight: input.imageHeight ?? null,
    updatedAt: FIXED_NOW,
  }
  e2eAttachments.set(attachmentId, updated)
  return toAttachmentResponse(cloneAttachment(updated))
}

export function listE2eMockAttachments(inspectionId: string, query: AttachmentListQuery = {}) {
  const inspection = getE2eMockInspectionById(inspectionId)
  if (!inspection) {
    throw new AttachmentError('ATTACHMENT_INSPECTION_NOT_FOUND', undefined, 404)
  }

  const archived = query.archived ?? 'active'

  return Array.from(e2eAttachments.values())
    .filter((attachment) => resolveInspectionId(attachment) === inspectionId)
    .filter((attachment) => attachment.uploadCompletedAt !== null)
    .filter((attachment) => {
      if (archived === 'archived') return attachment.archivedAt !== null
      if (archived === 'all') return true
      return attachment.archivedAt === null
    })
    .sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt.getTime() - b.createdAt.getTime())
    .map((attachment) => toAttachmentResponse(cloneAttachment(attachment)))
}

export function getE2eMockAttachmentById(attachmentId: string) {
  const attachment = e2eAttachments.get(attachmentId)
  if (!attachment) {
    return null
  }
  return toAttachmentResponse(cloneAttachment(attachment))
}

export function updateE2eMockAttachment(attachmentId: string, input: UpdateAttachmentInput) {
  const attachment = e2eAttachments.get(attachmentId)
  if (!attachment || !attachment.uploadCompletedAt) {
    throw AttachmentError.notFound()
  }

  const updated: Attachment = {
    ...attachment,
    caption: input.caption !== undefined ? input.caption : attachment.caption,
    sortOrder: input.sortOrder !== undefined ? input.sortOrder : attachment.sortOrder,
    updatedAt: FIXED_NOW,
  }
  e2eAttachments.set(attachmentId, updated)
  return toAttachmentResponse(cloneAttachment(updated))
}

export function archiveE2eMockAttachment(attachmentId: string) {
  const attachment = e2eAttachments.get(attachmentId)
  if (!attachment || !attachment.uploadCompletedAt) {
    throw AttachmentError.notFound()
  }
  if (attachment.archivedAt) {
    throw new AttachmentError('ATTACHMENT_ALREADY_ARCHIVED', undefined, 409)
  }

  const updated: Attachment = {
    ...attachment,
    archivedAt: FIXED_NOW,
    updatedAt: FIXED_NOW,
  }
  e2eAttachments.set(attachmentId, updated)
  return toAttachmentResponse(cloneAttachment(updated))
}

export function restoreE2eMockAttachment(attachmentId: string) {
  const attachment = e2eAttachments.get(attachmentId)
  if (!attachment) {
    throw AttachmentError.notFound()
  }
  if (!attachment.archivedAt) {
    throw new AttachmentError('ATTACHMENT_NOT_ARCHIVED', undefined, 409)
  }

  const updated: Attachment = {
    ...attachment,
    archivedAt: null,
    updatedAt: FIXED_NOW,
  }
  e2eAttachments.set(attachmentId, updated)
  return toAttachmentResponse(cloneAttachment(updated))
}

export function getE2eMockAttachmentStoragePath(attachmentId: string): string | null {
  return e2eAttachments.get(attachmentId)?.storagePath ?? null
}

export function createE2eAttachmentIdForTests(): string {
  return `cl_e2e_attachment_${randomBytes(4).toString('hex')}`
}
