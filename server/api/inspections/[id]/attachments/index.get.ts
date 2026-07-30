import { validateAttachmentListQuery, validateInspectionId } from '~/lib/attachment/attachment.validation'
import { toAttachmentResponse } from '~/types/attachment'
import { requireTenantContext } from '../../../../utils/tenant-context'
import {
  assertAttachmentDatabaseConfigured,
  getAttachmentService,
} from '../../../../utils/attachment-services'
import { handleAttachmentRouteError } from '../../../../utils/attachment-route-error'
import { hasE2eMockSession } from '../../../../utils/e2e-auth'
import { listE2eMockAttachments } from '../../../../utils/e2e-attachments'

export default defineEventHandler(async (event) => {
  const inspectionId = validateInspectionId(getRouterParam(event, 'id'))
  const query = validateAttachmentListQuery(getQuery(event) as Record<string, unknown>)

  if (hasE2eMockSession(event)) {
    try {
      return listE2eMockAttachments(inspectionId, query)
    } catch (error) {
      handleAttachmentRouteError(event, error)
    }
  }

  assertAttachmentDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const attachmentService = getAttachmentService()
    const attachments = await attachmentService.listAttachments(tenant, inspectionId, query)
    return attachments.map(toAttachmentResponse)
  } catch (error) {
    handleAttachmentRouteError(event, error)
  }
})
