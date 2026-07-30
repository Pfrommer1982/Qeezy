import { validateAttachmentId } from '~/lib/attachment/attachment.validation'
import { toAttachmentResponse } from '~/types/attachment'
import { requireTenantContext } from '../../utils/tenant-context'
import {
  assertAttachmentDatabaseConfigured,
  getAttachmentService,
} from '../../utils/attachment-services'
import { handleAttachmentRouteError } from '../../utils/attachment-route-error'
import { hasE2eMockSession } from '../../utils/e2e-auth'
import { getE2eMockAttachmentById } from '../../utils/e2e-attachments'

export default defineEventHandler(async (event) => {
  const attachmentId = validateAttachmentId(getRouterParam(event, 'id'))

  if (hasE2eMockSession(event)) {
    const attachment = getE2eMockAttachmentById(attachmentId)
    if (!attachment) {
      throw createError({ statusCode: 404 })
    }
    return attachment
  }

  assertAttachmentDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const attachmentService = getAttachmentService()
    const attachment = await attachmentService.getAttachment(tenant, attachmentId)
    return toAttachmentResponse(attachment)
  } catch (error) {
    handleAttachmentRouteError(event, error)
  }
})
