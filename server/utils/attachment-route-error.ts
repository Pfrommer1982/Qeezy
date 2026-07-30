import { AttachmentError } from '~/lib/attachment/attachment.errors'
import { TenantError } from '~/lib/tenant/tenant.errors'
import { mapAttachmentErrorToApiError } from './attachment-route-error-map'
import { mapTenantErrorToApiError } from './tenant-route-error-map'
import { sendApiError } from './api-error'

export function handleAttachmentRouteError(
  event: Parameters<typeof sendApiError>[0],
  error: unknown,
): never {
  if (error instanceof AttachmentError) {
    sendApiError(event, mapAttachmentErrorToApiError(error))
  }
  if (error instanceof TenantError) {
    sendApiError(event, mapTenantErrorToApiError(error))
  }
  throw error
}
