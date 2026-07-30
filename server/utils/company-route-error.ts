import type { H3Event } from 'h3'
import { CompanyError } from '~/lib/company/company.errors'
import { TenantError } from '~/lib/tenant/tenant.errors'
import { mapCompanyErrorToApiError } from './company-route-error-map'
import { mapTenantErrorToApiError } from './tenant-route-error-map'
import { handleAuthRouteError } from './auth-route-error'
import { sendApiError } from './api-error'

export function handleCompanyRouteError(event: H3Event, error: unknown): never {
  if (error instanceof CompanyError) {
    const apiError = mapCompanyErrorToApiError(error)
    sendApiError(event, apiError)
    throw createError({ statusCode: apiError.statusCode, data: apiError.toJSON() })
  }

  if (error instanceof TenantError) {
    const apiError = mapTenantErrorToApiError(error)
    sendApiError(event, apiError)
    throw createError({ statusCode: apiError.statusCode, data: apiError.toJSON() })
  }

  return handleAuthRouteError(event, error)
}
