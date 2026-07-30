import { InspectionError } from '~/lib/inspection/inspection.errors'
import { ApiError } from './api-error'

export function mapInspectionErrorToApiError(error: InspectionError): ApiError {
  const statusByCode: Record<InspectionError['code'], number> = {
    INSPECTION_NOT_FOUND: 404,
    INSPECTION_VALIDATION_ERROR: 400,
    INSPECTION_PERMISSION_DENIED: 403,
    INSPECTION_STATUS_TRANSITION_INVALID: 409,
    INSPECTION_NOT_EDITABLE: 409,
    INSPECTION_NOT_READY: 409,
    INSPECTION_ALREADY_ARCHIVED: 409,
    INSPECTION_NOT_ARCHIVED: 409,
    INSPECTION_PROJECT_ARCHIVED: 409,
    INSPECTION_VERSION_CONFLICT: 409,
    INSPECTION_READY_REQUIREMENTS_NOT_MET: 409,
    INSPECTION_AREA_NOT_FOUND: 404,
    INSPECTION_SURFACE_NOT_FOUND: 404,
    INSPECTION_DEDUCTION_NOT_FOUND: 404,
    INSPECTION_DEDUCTION_EXCEEDS_GROSS: 409,
    INSPECTION_MEASUREMENT_INVALID: 400,
    INSPECTION_CREATE_FAILED: 500,
    INSPECTION_UPDATE_FAILED: 500,
  }

  const categoryByCode: Record<InspectionError['code'], ApiError['category']> = {
    INSPECTION_NOT_FOUND: 'not_found',
    INSPECTION_VALIDATION_ERROR: 'validation',
    INSPECTION_PERMISSION_DENIED: 'authorization',
    INSPECTION_STATUS_TRANSITION_INVALID: 'conflict',
    INSPECTION_NOT_EDITABLE: 'conflict',
    INSPECTION_NOT_READY: 'conflict',
    INSPECTION_ALREADY_ARCHIVED: 'conflict',
    INSPECTION_NOT_ARCHIVED: 'conflict',
    INSPECTION_PROJECT_ARCHIVED: 'conflict',
    INSPECTION_VERSION_CONFLICT: 'conflict',
    INSPECTION_READY_REQUIREMENTS_NOT_MET: 'conflict',
    INSPECTION_AREA_NOT_FOUND: 'not_found',
    INSPECTION_SURFACE_NOT_FOUND: 'not_found',
    INSPECTION_DEDUCTION_NOT_FOUND: 'not_found',
    INSPECTION_DEDUCTION_EXCEEDS_GROSS: 'conflict',
    INSPECTION_MEASUREMENT_INVALID: 'validation',
    INSPECTION_CREATE_FAILED: 'provider',
    INSPECTION_UPDATE_FAILED: 'provider',
  }

  return new ApiError(
    statusByCode[error.code],
    error.code,
    error.message,
    categoryByCode[error.code],
  )
}
