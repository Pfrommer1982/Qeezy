import { validateAttachmentId } from '~/lib/attachment/attachment.validation'
import { requireTenantContext } from '../../../utils/tenant-context'
import {
  assertAttachmentDatabaseConfigured,
  getAttachmentService,
} from '../../../utils/attachment-services'
import { handleAttachmentRouteError } from '../../../utils/attachment-route-error'
import { hasE2eMockSession } from '../../../utils/e2e-auth'
import { getAttachmentStorageForE2e } from '../../../utils/attachment-services'
import { getE2eMockAttachmentById } from '../../../utils/e2e-attachments'

export default defineEventHandler(async (event) => {
  const attachmentId = validateAttachmentId(getRouterParam(event, 'id'))

  if (hasE2eMockSession(event)) {
    const attachment = getE2eMockAttachmentById(attachmentId)
    if (!attachment || !attachment.uploadCompletedAt) {
      throw createError({ statusCode: 404 })
    }

    return {
      signedUrl: `/api/e2e/storage/download?path=${encodeURIComponent(attachment.storagePath)}`,
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    }
  }

  assertAttachmentDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const attachmentService = getAttachmentService()
    return attachmentService.getSignedUrl(tenant, attachmentId)
  } catch (error) {
    handleAttachmentRouteError(event, error)
  }
})
