import { AttachmentError } from '~/lib/attachment/attachment.errors'
import { normalizeExtension } from '~/lib/attachment/attachment.mime'

const PATH_SEGMENT_PATTERN = /^[a-z0-9_-]+$/i

export interface AttachmentOwnerContext {
  companyId: string
  inspectionId: string
  inspectionAreaId?: string | null
  inspectionSurfaceId?: string | null
}

export function buildAttachmentStoragePath(
  owner: AttachmentOwnerContext,
  attachmentId: string,
  fileExtension: string,
): string {
  const ext = normalizeExtension(fileExtension)
  if (!ext || !PATH_SEGMENT_PATTERN.test(ext)) {
    throw AttachmentError.validation('Invalid file extension for storage path.')
  }

  assertSafeSegment(owner.companyId, 'companyId')
  assertSafeSegment(owner.inspectionId, 'inspectionId')
  assertSafeSegment(attachmentId, 'attachmentId')

  if (owner.inspectionSurfaceId) {
    assertSafeSegment(owner.inspectionSurfaceId, 'inspectionSurfaceId')
    return `${owner.companyId}/${owner.inspectionId}/surfaces/${owner.inspectionSurfaceId}/${attachmentId}.${ext}`
  }

  if (owner.inspectionAreaId) {
    assertSafeSegment(owner.inspectionAreaId, 'inspectionAreaId')
    return `${owner.companyId}/${owner.inspectionId}/areas/${owner.inspectionAreaId}/${attachmentId}.${ext}`
  }

  return `${owner.companyId}/${owner.inspectionId}/${attachmentId}.${ext}`
}

export function assertStoragePathMatchesOwner(
  storagePath: string,
  owner: AttachmentOwnerContext,
  attachmentId: string,
  fileExtension: string,
): void {
  const expected = buildAttachmentStoragePath(owner, attachmentId, fileExtension)
  if (storagePath !== expected) {
    throw AttachmentError.validation('Storage path does not match attachment owner.')
  }

  if (storagePath.includes('..') || storagePath.startsWith('/')) {
    throw AttachmentError.validation('Invalid storage path.')
  }
}

function assertSafeSegment(value: string, fieldName: string): void {
  if (!value || !PATH_SEGMENT_PATTERN.test(value)) {
    throw AttachmentError.validation(`${fieldName} contains invalid path characters.`)
  }
}
