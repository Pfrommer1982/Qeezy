import { ProjectError } from '~/lib/project/project.errors'
import { TenantError } from '~/lib/tenant/tenant.errors'
import { mapProjectErrorToApiError } from './project-route-error-map'
import { mapTenantErrorToApiError } from './tenant-route-error-map'
import { sendApiError } from './api-error'

export function handleProjectRouteError(event: Parameters<typeof sendApiError>[0], error: unknown): never {
  if (error instanceof ProjectError) {
    sendApiError(event, mapProjectErrorToApiError(error))
  }
  if (error instanceof TenantError) {
    sendApiError(event, mapTenantErrorToApiError(error))
  }
  throw error
}
