import {
  validateAttachmentId,
  validateUpdateAttachmentInput,
} from '~/lib/attachment/attachment.validation'
import { toAttachmentResponse } from '~/types/attachment'
import { requireTenantContext } from '../../utils/tenant-context'
import {
  assertAttachmentDatabaseConfigured,
  getAttachmentService,
} from '../../utils/attachment-services'
import { handleAttachmentRouteError } from '../../utils/attachment-route-error'
import { hasE2eMockSession } from '../../utils/e2e-auth'
import { updateE2eMockAttachment } from '../../utils/e2e-attachments'

export default defineEventHandler(async (event) => {
  const attachmentId = validateAttachmentId(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const input = validateUpdateAttachmentInput(body as Record<string, unknown>)

  if (hasE2eMockSession(event)) {
    return updateE2eMockAttachment(attachmentId, input)
  }

  assertAttachmentDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const attachmentService = getAttachmentService()
    const attachment = await attachmentService.updateAttachment(tenant, attachmentId, input)
    return toAttachmentResponse(attachment)
  } catch (error) {
    handleAttachmentRouteError(event, error)
  }
})
