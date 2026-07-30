import type { AttachmentErrorCode } from '~/lib/attachment/attachment.errors'
import { AttachmentError } from '~/lib/attachment/attachment.errors'
import { ApiError } from './api-error'

export function mapAttachmentErrorToApiError(error: AttachmentError): ApiError {
  const statusByCode: Record<AttachmentErrorCode, number> = {
    ATTACHMENT_VALIDATION_ERROR: 400,
    ATTACHMENT_NOT_FOUND: 404,
    ATTACHMENT_ALREADY_ARCHIVED: 409,
    ATTACHMENT_NOT_ARCHIVED: 409,
    ATTACHMENT_UPLOAD_INCOMPLETE: 409,
    ATTACHMENT_UPLOAD_ALREADY_COMPLETE: 409,
    ATTACHMENT_INSPECTION_NOT_FOUND: 404,
    ATTACHMENT_AREA_NOT_FOUND: 404,
    ATTACHMENT_SURFACE_NOT_FOUND: 404,
    ATTACHMENT_INSPECTION_ARCHIVED: 409,
    ATTACHMENT_PROJECT_ARCHIVED: 409,
    ATTACHMENT_PERMISSION_DENIED: 403,
    ATTACHMENT_STORAGE_UNAVAILABLE: 503,
    ATTACHMENT_STORAGE_ERROR: 502,
    ATTACHMENT_CREATE_FAILED: 500,
    ATTACHMENT_UPDATE_FAILED: 500,
  }

  const categoryByCode: Record<AttachmentErrorCode, ApiError['category']> = {
    ATTACHMENT_VALIDATION_ERROR: 'validation',
    ATTACHMENT_NOT_FOUND: 'not_found',
    ATTACHMENT_ALREADY_ARCHIVED: 'conflict',
    ATTACHMENT_NOT_ARCHIVED: 'conflict',
    ATTACHMENT_UPLOAD_INCOMPLETE: 'conflict',
    ATTACHMENT_UPLOAD_ALREADY_COMPLETE: 'conflict',
    ATTACHMENT_INSPECTION_NOT_FOUND: 'not_found',
    ATTACHMENT_AREA_NOT_FOUND: 'not_found',
    ATTACHMENT_SURFACE_NOT_FOUND: 'not_found',
    ATTACHMENT_INSPECTION_ARCHIVED: 'conflict',
    ATTACHMENT_PROJECT_ARCHIVED: 'conflict',
    ATTACHMENT_PERMISSION_DENIED: 'authorization',
    ATTACHMENT_STORAGE_UNAVAILABLE: 'provider',
    ATTACHMENT_STORAGE_ERROR: 'provider',
    ATTACHMENT_CREATE_FAILED: 'provider',
    ATTACHMENT_UPDATE_FAILED: 'provider',
  }

  return new ApiError(
    statusByCode[error.code],
    error.code,
    error.message,
    categoryByCode[error.code],
  )
}
