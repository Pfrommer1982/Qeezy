import {
  validateCreateAttachmentUploadInput,
  validateInspectionId,
} from '~/lib/attachment/attachment.validation'
import { requireTenantContext } from '../../../../utils/tenant-context'
import {
  assertAttachmentDatabaseConfigured,
  getAttachmentService,
} from '../../../../utils/attachment-services'
import { handleAttachmentRouteError } from '../../../../utils/attachment-route-error'
import { hasE2eMockSession } from '../../../../utils/e2e-auth'
import { createE2eMockAttachmentUpload } from '../../../../utils/e2e-attachments'

export default defineEventHandler(async (event) => {
  const inspectionId = validateInspectionId(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const input = validateCreateAttachmentUploadInput(body as Record<string, unknown>)

  if (hasE2eMockSession(event)) {
    return createE2eMockAttachmentUpload(inspectionId, input)
  }

  assertAttachmentDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const attachmentService = getAttachmentService()
    return attachmentService.createUpload(tenant, inspectionId, input)
  } catch (error) {
    handleAttachmentRouteError(event, error)
  }
})
