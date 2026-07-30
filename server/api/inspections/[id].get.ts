import { validateInspectionId } from '~/lib/inspection/inspection.validation'
import { toInspectionResponse } from '~/types/inspection'
import { requireTenantContext } from '../../utils/tenant-context'
import {
  assertInspectionDatabaseConfigured,
  getInspectionService,
} from '../../utils/inspection-services'
import { handleInspectionRouteError } from '../../utils/inspection-route-error'
import { getE2eMockInspectionById } from '../../utils/e2e-inspections'
import { hasE2eMockSession } from '../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  const id = validateInspectionId(getRouterParam(event, 'id'))

  if (hasE2eMockSession(event)) {
    const inspection = getE2eMockInspectionById(id)
    if (!inspection) {
      throw createError({ statusCode: 404 })
    }
    return inspection
  }

  assertInspectionDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const inspectionService = getInspectionService()
    const inspection = await inspectionService.getInspection(tenant, id)
    return toInspectionResponse(inspection)
  } catch (error) {
    handleInspectionRouteError(event, error)
  }
})
