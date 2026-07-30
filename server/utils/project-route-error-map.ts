import { ProjectError } from '~/lib/project/project.errors'
import { ApiError } from './api-error'

export function mapProjectErrorToApiError(error: ProjectError): ApiError {
  const statusByCode: Record<ProjectError['code'], number> = {
    PROJECT_VALIDATION_ERROR: 400,
    PROJECT_NOT_FOUND: 404,
    PROJECT_PERMISSION_DENIED: 403,
    PROJECT_STATUS_TRANSITION_INVALID: 409,
    PROJECT_ALREADY_ARCHIVED: 409,
    PROJECT_NOT_ARCHIVED: 409,
    PROJECT_CUSTOMER_ARCHIVED: 409,
    PROJECT_CUSTOMER_NOT_FOUND: 404,
    PROJECT_CREATE_FAILED: 500,
    PROJECT_UPDATE_FAILED: 500,
    PROJECT_REFERENCE_GENERATION_FAILED: 500,
    PROJECT_DATABASE_UNAVAILABLE: 503,
  }

  const categoryByCode: Record<ProjectError['code'], ApiError['category']> = {
    PROJECT_VALIDATION_ERROR: 'validation',
    PROJECT_NOT_FOUND: 'not_found',
    PROJECT_PERMISSION_DENIED: 'authorization',
    PROJECT_STATUS_TRANSITION_INVALID: 'conflict',
    PROJECT_ALREADY_ARCHIVED: 'conflict',
    PROJECT_NOT_ARCHIVED: 'conflict',
    PROJECT_CUSTOMER_ARCHIVED: 'conflict',
    PROJECT_CUSTOMER_NOT_FOUND: 'not_found',
    PROJECT_CREATE_FAILED: 'provider',
    PROJECT_UPDATE_FAILED: 'provider',
    PROJECT_REFERENCE_GENERATION_FAILED: 'provider',
    PROJECT_DATABASE_UNAVAILABLE: 'provider',
  }

  return new ApiError(
    statusByCode[error.code],
    error.code,
    error.message,
    categoryByCode[error.code],
  )
}
