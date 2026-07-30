import {
  validateCreateSurfaceInput,
  validateExpectedVersion,
  validateInspectionId,
} from '~/lib/inspection/inspection.validation'
import { toInspectionResponse } from '~/types/inspection'
import { requireTenantContext } from '../../../../../../utils/tenant-context'
import {
  assertInspectionDatabaseConfigured,
  getInspectionService,
} from '../../../../../../utils/inspection-services'
import { handleInspectionRouteError } from '../../../../../../utils/inspection-route-error'
import { addE2eMockInspectionSurface } from '../../../../../../utils/e2e-inspections'
import { hasE2eMockSession } from '../../../../../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  const id = validateInspectionId(getRouterParam(event, 'id'))
  const areaId = validateInspectionId(getRouterParam(event, 'areaId'))
  const body = await readBody(event)
  const expectedVersion = validateExpectedVersion(body as Record<string, unknown>)
  const input = validateCreateSurfaceInput(body as Record<string, unknown>)

  if (hasE2eMockSession(event)) {
    return addE2eMockInspectionSurface(id, areaId, expectedVersion, input)
  }

  assertInspectionDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const inspectionService = getInspectionService()
    const inspection = await inspectionService.addSurface(
      tenant,
      id,
      areaId,
      expectedVersion,
      input,
    )
    return toInspectionResponse(inspection)
  } catch (error) {
    handleInspectionRouteError(event, error)
  }
})
