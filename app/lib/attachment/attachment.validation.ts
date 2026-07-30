import { AttachmentError } from '~/lib/attachment/attachment.errors'
import {
  extensionFromFilename,
  isAllowedExtension,
  isAllowedMimeType,
  maxBytesForMimeType,
  mimeMatchesExtension,
} from '~/lib/attachment/attachment.mime'
import type {
  AttachmentListQuery,
  CompleteAttachmentUploadInput,
  CreateAttachmentUploadInput,
  UpdateAttachmentInput,
} from '~/types/attachment'

const ID_PATTERN = /^[a-z0-9_]{8,64}$/i

export const FIELD_MAX_LENGTHS = {
  originalFilename: 255,
  caption: 2000,
} as const

function containsControlCharacters(value: string): boolean {
  for (const char of value) {
    const code = char.charCodeAt(0)
    if (code <= 8 || code === 11 || code === 12 || (code >= 14 && code <= 31) || code === 127) {
      return true
    }
  }
  return false
}

function rejectControlCharacters(value: string, fieldName: string): string {
  if (containsControlCharacters(value)) {
    throw AttachmentError.validation(`${fieldName} contains invalid characters.`)
  }
  return value
}

export function validateAttachmentId(value: unknown): string {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) {
    throw AttachmentError.validation('Invalid attachment id.')
  }
  return value
}

export function validateInspectionId(value: unknown): string {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) {
    throw AttachmentError.validation('Invalid inspection id.')
  }
  return value
}

export function validateOptionalAreaId(value: unknown): string | null {
  if (value === null || value === undefined || value === '') {
    return null
  }
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) {
    throw AttachmentError.validation('Invalid inspection area id.')
  }
  return value
}

export function validateOptionalSurfaceId(value: unknown): string | null {
  if (value === null || value === undefined || value === '') {
    return null
  }
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) {
    throw AttachmentError.validation('Invalid inspection surface id.')
  }
  return value
}

export function validateCreateAttachmentUploadInput(
  body: Record<string, unknown>,
): CreateAttachmentUploadInput {
  const originalFilename = requireNonEmptyString(
    body.originalFilename,
    'originalFilename',
    FIELD_MAX_LENGTHS.originalFilename,
  )
  const mimeType = requireNonEmptyString(body.mimeType, 'mimeType', 100).toLowerCase()
  const fileSize = validateFileSize(body.fileSize, mimeType)
  const inspectionAreaId = validateOptionalAreaId(body.inspectionAreaId)
  const inspectionSurfaceId = validateOptionalSurfaceId(body.inspectionSurfaceId)

  validateOwnerSelection(inspectionAreaId, inspectionSurfaceId)

  const extension = extensionFromFilename(originalFilename)
  if (!extension || !isAllowedExtension(extension)) {
    throw AttachmentError.validation('Unsupported file extension.')
  }

  if (!isAllowedMimeType(mimeType)) {
    throw AttachmentError.validation('Unsupported mime type.')
  }

  if (!mimeMatchesExtension(mimeType, extension)) {
    throw AttachmentError.validation('Mime type does not match file extension.')
  }

  const caption =
    body.caption === undefined
      ? null
      : normalizeOptionalString(body.caption, 'caption', FIELD_MAX_LENGTHS.caption)

  return {
    originalFilename,
    mimeType,
    fileSize,
    inspectionAreaId,
    inspectionSurfaceId,
    caption,
  }
}

export function validateCompleteAttachmentUploadInput(
  body: Record<string, unknown>,
): CompleteAttachmentUploadInput {
  const input: CompleteAttachmentUploadInput = {}

  if (body.imageWidth !== undefined && body.imageWidth !== null) {
    input.imageWidth = validatePositiveInteger(body.imageWidth, 'imageWidth')
  }

  if (body.imageHeight !== undefined && body.imageHeight !== null) {
    input.imageHeight = validatePositiveInteger(body.imageHeight, 'imageHeight')
  }

  return input
}

export function validateUpdateAttachmentInput(body: Record<string, unknown>): UpdateAttachmentInput {
  const input: UpdateAttachmentInput = {}

  if (body.caption !== undefined) {
    input.caption = normalizeOptionalString(body.caption, 'caption', FIELD_MAX_LENGTHS.caption)
  }

  if (body.sortOrder !== undefined) {
    input.sortOrder = validateNonNegativeInteger(body.sortOrder, 'sortOrder')
  }

  if (Object.keys(input).length === 0) {
    throw AttachmentError.validation('No updatable fields provided.')
  }

  return input
}

export function validateAttachmentListQuery(query: Record<string, unknown>): AttachmentListQuery {
  const result: AttachmentListQuery = {}

  if (query.archived !== undefined) {
    const archived = String(query.archived)
    if (archived === 'true') {
      result.archived = 'archived'
    } else if (archived === 'active' || archived === 'archived' || archived === 'all') {
      result.archived = archived
    } else {
      throw AttachmentError.validation('Invalid archived filter.')
    }
  }

  if (query.ownerType !== undefined) {
    const ownerType = String(query.ownerType)
    if (['inspection', 'area', 'surface', 'all'].includes(ownerType)) {
      result.ownerType = ownerType as AttachmentListQuery['ownerType']
    } else {
      throw AttachmentError.validation('Invalid ownerType filter.')
    }
  }

  if (query.inspectionAreaId !== undefined) {
    result.inspectionAreaId = validateOptionalAreaId(query.inspectionAreaId) ?? undefined
  }

  if (query.inspectionSurfaceId !== undefined) {
    result.inspectionSurfaceId = validateOptionalSurfaceId(query.inspectionSurfaceId) ?? undefined
  }

  return result
}

function validateOwnerSelection(
  inspectionAreaId: string | null,
  inspectionSurfaceId: string | null,
): void {
  if (inspectionSurfaceId && !inspectionAreaId) {
    throw AttachmentError.validation('Surface attachments require an inspection area id.')
  }
}

function validateFileSize(value: unknown, mimeType: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    throw AttachmentError.validation('fileSize must be a positive integer.')
  }

  const maxBytes = maxBytesForMimeType(mimeType)
  if (value > maxBytes) {
    throw AttachmentError.validation('File exceeds maximum allowed size.')
  }

  return value
}

function requireNonEmptyString(value: unknown, fieldName: string, maxLength: number): string {
  const normalized = normalizeOptionalString(value, fieldName, maxLength)
  if (!normalized) {
    throw AttachmentError.validation(`${fieldName} is required.`)
  }
  return normalized
}

function normalizeOptionalString(
  value: unknown,
  fieldName: string,
  maxLength: number,
): string | null {
  if (value === null || value === undefined) {
    return null
  }

  if (typeof value !== 'string') {
    throw AttachmentError.validation(`${fieldName} must be a string.`)
  }

  const trimmed = rejectControlCharacters(value.trim(), fieldName)
  if (!trimmed) {
    return null
  }

  if (trimmed.length > maxLength) {
    throw AttachmentError.validation(`${fieldName} is too long.`)
  }

  return trimmed
}

function validatePositiveInteger(value: unknown, fieldName: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    throw AttachmentError.validation(`${fieldName} must be a positive integer.`)
  }
  return value
}

function validateNonNegativeInteger(value: unknown, fieldName: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw AttachmentError.validation(`${fieldName} must be a non-negative integer.`)
  }
  return value
}

export function resolveAttachmentOwnerFields(
  inspectionId: string,
  inspectionAreaId: string | null,
  inspectionSurfaceId: string | null,
): {
  inspectionId: string | null
  inspectionAreaId: string | null
  inspectionSurfaceId: string | null
} {
  if (inspectionSurfaceId) {
    return {
      inspectionId: null,
      inspectionAreaId: null,
      inspectionSurfaceId,
    }
  }

  if (inspectionAreaId) {
    return {
      inspectionId: null,
      inspectionAreaId,
      inspectionSurfaceId: null,
    }
  }

  return {
    inspectionId,
    inspectionAreaId: null,
    inspectionSurfaceId: null,
  }
}
