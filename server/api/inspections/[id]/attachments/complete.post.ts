import {
  validateAttachmentId,
  validateCompleteAttachmentUploadInput,
} from '~/lib/attachment/attachment.validation'
import { toAttachmentResponse } from '~/types/attachment'
import { requireTenantContext } from '../../../../utils/tenant-context'
import {
  assertAttachmentDatabaseConfigured,
  getAttachmentService,
} from '../../../../utils/attachment-services'
import { handleAttachmentRouteError } from '../../../../utils/attachment-route-error'
import { hasE2eMockSession } from '../../../../utils/e2e-auth'
import { completeE2eMockAttachmentUpload } from '../../../../utils/e2e-attachments'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const attachmentId = validateAttachmentId((body as Record<string, unknown>).attachmentId)
  const input = validateCompleteAttachmentUploadInput(body as Record<string, unknown>)

  if (hasE2eMockSession(event)) {
    return await completeE2eMockAttachmentUpload(attachmentId, input)
  }

  assertAttachmentDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const attachmentService = getAttachmentService()
    const attachment = await attachmentService.completeUpload(tenant, attachmentId, input)
    return toAttachmentResponse(attachment)
  } catch (error) {
    handleAttachmentRouteError(event, error)
  }
})
