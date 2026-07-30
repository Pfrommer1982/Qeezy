import { CompanyError } from '~/lib/company/company.errors'
import { ApiError } from './api-error'

export function mapCompanyErrorToApiError(error: CompanyError): ApiError {
  const statusByCode: Record<CompanyError['code'], number> = {
    COMPANY_VALIDATION_ERROR: 400,
    COMPANY_ALREADY_EXISTS: 409,
    COMPANY_NOT_FOUND: 404,
    COMPANY_FORBIDDEN: 403,
    COMPANY_SLUG_UNAVAILABLE: 409,
    COMPANY_DATABASE_UNAVAILABLE: 503,
  }

  const categoryByCode: Record<CompanyError['code'], ApiError['category']> = {
    COMPANY_VALIDATION_ERROR: 'validation',
    COMPANY_ALREADY_EXISTS: 'conflict',
    COMPANY_NOT_FOUND: 'not_found',
    COMPANY_FORBIDDEN: 'authorization',
    COMPANY_SLUG_UNAVAILABLE: 'conflict',
    COMPANY_DATABASE_UNAVAILABLE: 'provider',
  }

  return new ApiError(
    statusByCode[error.code],
    error.code,
    error.message,
    categoryByCode[error.code],
  )
}
