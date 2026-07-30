import type { H3Event } from 'h3'
import { CustomerError } from '~/lib/customer/customer.errors'
import { TenantError } from '~/lib/tenant/tenant.errors'
import { mapCustomerErrorToApiError } from './customer-route-error-map'
import { mapTenantErrorToApiError } from './tenant-route-error-map'
import { handleAuthRouteError } from './auth-route-error'
import { sendApiError } from './api-error'

export function handleCustomerRouteError(event: H3Event, error: unknown): never {
  if (error instanceof CustomerError) {
    const apiError = mapCustomerErrorToApiError(error)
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
