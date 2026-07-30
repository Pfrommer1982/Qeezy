import { TenantError } from '~/lib/tenant/tenant.errors'
import { ApiError } from './api-error'

export function mapTenantErrorToApiError(error: TenantError): ApiError {
  const statusByCode: Record<TenantError['code'], number> = {
    TENANT_CONTEXT_INVALID: 400,
    TENANT_MEMBERSHIP_MISSING: 404,
    TENANT_AMBIGUOUS_MEMBERSHIP: 409,
    TENANT_ROLE_UNSUPPORTED: 403,
    TENANT_PERMISSION_DENIED: 403,
    TENANT_RESOURCE_NOT_FOUND: 404,
  }

  const categoryByCode: Record<TenantError['code'], ApiError['category']> = {
    TENANT_CONTEXT_INVALID: 'validation',
    TENANT_MEMBERSHIP_MISSING: 'not_found',
    TENANT_AMBIGUOUS_MEMBERSHIP: 'conflict',
    TENANT_ROLE_UNSUPPORTED: 'authorization',
    TENANT_PERMISSION_DENIED: 'authorization',
    TENANT_RESOURCE_NOT_FOUND: 'not_found',
  }

  return new ApiError(
    statusByCode[error.code],
    error.code,
    error.message,
    categoryByCode[error.code],
  )
}
