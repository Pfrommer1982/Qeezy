export type AttachmentErrorCode =
  | 'ATTACHMENT_VALIDATION_ERROR'
  | 'ATTACHMENT_NOT_FOUND'
  | 'ATTACHMENT_ALREADY_ARCHIVED'
  | 'ATTACHMENT_NOT_ARCHIVED'
  | 'ATTACHMENT_UPLOAD_INCOMPLETE'
  | 'ATTACHMENT_UPLOAD_ALREADY_COMPLETE'
  | 'ATTACHMENT_INSPECTION_NOT_FOUND'
  | 'ATTACHMENT_AREA_NOT_FOUND'
  | 'ATTACHMENT_SURFACE_NOT_FOUND'
  | 'ATTACHMENT_INSPECTION_ARCHIVED'
  | 'ATTACHMENT_PROJECT_ARCHIVED'
  | 'ATTACHMENT_PERMISSION_DENIED'
  | 'ATTACHMENT_STORAGE_UNAVAILABLE'
  | 'ATTACHMENT_STORAGE_ERROR'
  | 'ATTACHMENT_CREATE_FAILED'
  | 'ATTACHMENT_UPDATE_FAILED'

const ATTACHMENT_ERROR_MESSAGES: Record<AttachmentErrorCode, string> = {
  ATTACHMENT_VALIDATION_ERROR: 'Attachment input is invalid.',
  ATTACHMENT_NOT_FOUND: 'Attachment not found.',
  ATTACHMENT_ALREADY_ARCHIVED: 'Attachment is already archived.',
  ATTACHMENT_NOT_ARCHIVED: 'Attachment is not archived.',
  ATTACHMENT_UPLOAD_INCOMPLETE: 'Attachment upload is not complete.',
  ATTACHMENT_UPLOAD_ALREADY_COMPLETE: 'Attachment upload is already complete.',
  ATTACHMENT_INSPECTION_NOT_FOUND: 'Inspection not found.',
  ATTACHMENT_AREA_NOT_FOUND: 'Inspection area not found.',
  ATTACHMENT_SURFACE_NOT_FOUND: 'Inspection surface not found.',
  ATTACHMENT_INSPECTION_ARCHIVED: 'Inspection is archived.',
  ATTACHMENT_PROJECT_ARCHIVED: 'Project is archived.',
  ATTACHMENT_PERMISSION_DENIED: 'Permission denied.',
  ATTACHMENT_STORAGE_UNAVAILABLE: 'File storage is unavailable.',
  ATTACHMENT_STORAGE_ERROR: 'File storage operation failed.',
  ATTACHMENT_CREATE_FAILED: 'Unable to create attachment.',
  ATTACHMENT_UPDATE_FAILED: 'Unable to update attachment.',
}

export class AttachmentError extends Error {
  readonly code: AttachmentErrorCode
  readonly statusCode: number
  readonly issues?: string[]

  constructor(
    code: AttachmentErrorCode,
    message?: string,
    statusCode = 400,
    issues?: string[],
  ) {
    super(message ?? ATTACHMENT_ERROR_MESSAGES[code])
    this.name = 'AttachmentError'
    this.code = code
    this.statusCode = statusCode
    this.issues = issues
  }

  static validation(message: string, issues?: string[]): AttachmentError {
    return new AttachmentError('ATTACHMENT_VALIDATION_ERROR', message, 400, issues)
  }

  static notFound(): AttachmentError {
    return new AttachmentError('ATTACHMENT_NOT_FOUND', undefined, 404)
  }
}
