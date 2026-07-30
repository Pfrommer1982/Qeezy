import { validateExpectedVersion, validateInspectionId } from '~/lib/inspection/inspection.validation'
import { toInspectionResponse } from '~/types/inspection'
import { requireTenantContext } from '../../../utils/tenant-context'
import {
  assertInspectionDatabaseConfigured,
  getInspectionService,
} from '../../../utils/inspection-services'
import { handleInspectionRouteError } from '../../../utils/inspection-route-error'
import { markE2eMockInspectionReady } from '../../../utils/e2e-inspections'
import { hasE2eMockSession } from '../../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  const id = validateInspectionId(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const expectedVersion = validateExpectedVersion(body as Record<string, unknown>)

  if (hasE2eMockSession(event)) {
    const inspection = markE2eMockInspectionReady(id, expectedVersion)
    if (!inspection) {
      throw createError({ statusCode: 404 })
    }
    return inspection
  }

  assertInspectionDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const inspectionService = getInspectionService()
    const inspection = await inspectionService.markInspectionReady(tenant, id, expectedVersion)
    return toInspectionResponse(inspection)
  } catch (error) {
    handleInspectionRouteError(event, error)
  }
})
