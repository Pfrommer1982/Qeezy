import { CustomerError } from '~/lib/customer/customer.errors'
import { ApiError } from './api-error'

export function mapCustomerErrorToApiError(error: CustomerError): ApiError {
  const statusByCode: Record<CustomerError['code'], number> = {
    CUSTOMER_VALIDATION_ERROR: 400,
    CUSTOMER_NOT_FOUND: 404,
    CUSTOMER_ALREADY_ARCHIVED: 409,
    CUSTOMER_NOT_ARCHIVED: 409,
    CUSTOMER_CREATE_FAILED: 500,
    CUSTOMER_UPDATE_FAILED: 500,
    CUSTOMER_DATABASE_UNAVAILABLE: 503,
  }

  const categoryByCode: Record<CustomerError['code'], ApiError['category']> = {
    CUSTOMER_VALIDATION_ERROR: 'validation',
    CUSTOMER_NOT_FOUND: 'not_found',
    CUSTOMER_ALREADY_ARCHIVED: 'conflict',
    CUSTOMER_NOT_ARCHIVED: 'conflict',
    CUSTOMER_CREATE_FAILED: 'provider',
    CUSTOMER_UPDATE_FAILED: 'provider',
    CUSTOMER_DATABASE_UNAVAILABLE: 'provider',
  }

  return new ApiError(
    statusByCode[error.code],
    error.code,
    error.message,
    categoryByCode[error.code],
  )
}
