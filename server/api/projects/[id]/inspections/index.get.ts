import { validateProjectId } from '~/lib/project/project.validation'
import { validateInspectionListQuery } from '~/lib/inspection/inspection.validation'
import { toInspectionListResponse } from '~/types/inspection'
import { requireTenantContext } from '../../../../utils/tenant-context'
import {
  assertInspectionDatabaseConfigured,
  getInspectionService,
} from '../../../../utils/inspection-services'
import { handleInspectionRouteError } from '../../../../utils/inspection-route-error'
import {
  getE2eMockInspectionListResponse,
  parseE2eInspectionListQuery,
} from '../../../../utils/e2e-inspections'
import { hasE2eMockSession } from '../../../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  const projectId = validateProjectId(getRouterParam(event, 'id'))

  if (hasE2eMockSession(event)) {
    const query = parseE2eInspectionListQuery(getQuery(event) as Record<string, unknown>)
    return getE2eMockInspectionListResponse(projectId, query)
  }

  assertInspectionDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const query = validateInspectionListQuery(getQuery(event) as Record<string, unknown>)
    const inspectionService = getInspectionService()
    const result = await inspectionService.listInspectionsForProject(tenant, projectId, query)
    return toInspectionListResponse(result)
  } catch (error) {
    handleInspectionRouteError(event, error)
  }
})
