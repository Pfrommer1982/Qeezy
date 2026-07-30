export type AttachmentOwnerType = 'inspection' | 'area' | 'surface'

export interface Attachment {
  id: string
  companyId: string
  inspectionId: string | null
  inspectionAreaId: string | null
  inspectionSurfaceId: string | null
  storagePath: string
  originalFilename: string
  mimeType: string
  fileExtension: string
  fileSize: number
  imageWidth: number | null
  imageHeight: number | null
  uploadedByUserId: string
  caption: string | null
  sortOrder: number
  uploadCompletedAt: Date | null
  archivedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface AttachmentResponse {
  id: string
  inspectionId: string | null
  inspectionAreaId: string | null
  inspectionSurfaceId: string | null
  originalFilename: string
  mimeType: string
  fileExtension: string
  fileSize: number
  imageWidth: number | null
  imageHeight: number | null
  uploadedByUserId: string
  caption: string | null
  sortOrder: number
  uploadCompletedAt: string | null
  archivedAt: string | null
  createdAt: string
  updatedAt: string
  isImage: boolean
  isPdf: boolean
}

export interface CreateAttachmentUploadInput {
  originalFilename: string
  mimeType: string
  fileSize: number
  inspectionAreaId?: string | null
  inspectionSurfaceId?: string | null
  caption?: string | null
}

export interface CompleteAttachmentUploadInput {
  imageWidth?: number | null
  imageHeight?: number | null
}

export interface UpdateAttachmentInput {
  caption?: string | null
  sortOrder?: number
}

export interface AttachmentUploadResponse {
  attachment: AttachmentResponse
  uploadUrl: string
  uploadToken: string
}

export interface AttachmentSignedUrlResponse {
  signedUrl: string
  expiresAt: string
}

export interface AttachmentListQuery {
  archived?: 'active' | 'archived' | 'all'
  ownerType?: AttachmentOwnerType | 'all'
  inspectionAreaId?: string
  inspectionSurfaceId?: string
}

export function toAttachmentResponse(attachment: Attachment): AttachmentResponse {
  const mime = attachment.mimeType.toLowerCase()
  return {
    id: attachment.id,
    inspectionId: attachment.inspectionId,
    inspectionAreaId: attachment.inspectionAreaId,
    inspectionSurfaceId: attachment.inspectionSurfaceId,
    originalFilename: attachment.originalFilename,
    mimeType: attachment.mimeType,
    fileExtension: attachment.fileExtension,
    fileSize: attachment.fileSize,
    imageWidth: attachment.imageWidth,
    imageHeight: attachment.imageHeight,
    uploadedByUserId: attachment.uploadedByUserId,
    caption: attachment.caption,
    sortOrder: attachment.sortOrder,
    uploadCompletedAt: attachment.uploadCompletedAt?.toISOString() ?? null,
    archivedAt: attachment.archivedAt?.toISOString() ?? null,
    createdAt: attachment.createdAt.toISOString(),
    updatedAt: attachment.updatedAt.toISOString(),
    isImage: mime.startsWith('image/'),
    isPdf: mime === 'application/pdf',
  }
}
