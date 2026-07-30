import {
  validateExpectedVersion,
  validateInspectionId,
  validateReorderInput,
} from '~/lib/inspection/inspection.validation'
import { toInspectionResponse } from '~/types/inspection'
import { requireTenantContext } from '../../../../../../../../utils/tenant-context'
import {
  assertInspectionDatabaseConfigured,
  getInspectionService,
} from '../../../../../../../../utils/inspection-services'
import { handleInspectionRouteError } from '../../../../../../../../utils/inspection-route-error'
import { reorderE2eMockSurfaceDeductions } from '../../../../../../../../utils/e2e-inspections'
import { hasE2eMockSession } from '../../../../../../../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  const id = validateInspectionId(getRouterParam(event, 'id'))
  const surfaceId = validateInspectionId(getRouterParam(event, 'surfaceId'))
  const body = await readBody(event)
  const expectedVersion = validateExpectedVersion(body as Record<string, unknown>)
  const input = validateReorderInput(body as Record<string, unknown>)

  if (hasE2eMockSession(event)) {
    return reorderE2eMockSurfaceDeductions(id, surfaceId, expectedVersion, input)
  }

  assertInspectionDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const inspectionService = getInspectionService()
    const inspection = await inspectionService.reorderDeductions(
      tenant,
      id,
      surfaceId,
      expectedVersion,
      input,
    )
    return toInspectionResponse(inspection)
  } catch (error) {
    handleInspectionRouteError(event, error)
  }
})
