import { validateAttachmentId } from '~/lib/attachment/attachment.validation'
import { toAttachmentResponse } from '~/types/attachment'
import { requireTenantContext } from '../../../utils/tenant-context'
import {
  assertAttachmentDatabaseConfigured,
  getAttachmentService,
} from '../../../utils/attachment-services'
import { handleAttachmentRouteError } from '../../../utils/attachment-route-error'
import { hasE2eMockSession } from '../../../utils/e2e-auth'
import { restoreE2eMockAttachment } from '../../../utils/e2e-attachments'

export default defineEventHandler(async (event) => {
  const attachmentId = validateAttachmentId(getRouterParam(event, 'id'))

  if (hasE2eMockSession(event)) {
    return restoreE2eMockAttachment(attachmentId)
  }

  assertAttachmentDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const attachmentService = getAttachmentService()
    const attachment = await attachmentService.restoreAttachment(tenant, attachmentId)
    return toAttachmentResponse(attachment)
  } catch (error) {
    handleAttachmentRouteError(event, error)
  }
})
