import { validateCustomerId } from '~/lib/customer/customer.validation'
import { parseProjectListQuery } from '~/lib/project/project.validation'
import { toProjectListResponse } from '~/types/project'
import { requireTenantContext } from '../../../utils/tenant-context'
import { assertProjectDatabaseConfigured, getProjectService } from '../../../utils/project-services'
import { handleProjectRouteError } from '../../../utils/project-route-error'
import {
  getE2eMockProjectsForCustomer,
  parseE2eProjectListQuery,
} from '../../../utils/e2e-projects'
import { hasE2eMockSession } from '../../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  const customerId = validateCustomerId(getRouterParam(event, 'id'))

  if (hasE2eMockSession(event)) {
    const query = parseE2eProjectListQuery(getQuery(event))
    return getE2eMockProjectsForCustomer(customerId, query)
  }

  assertProjectDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const query = parseProjectListQuery(getQuery(event) as Record<string, unknown>)
    const projectService = getProjectService()
    const result = await projectService.listProjectsForCustomer(tenant, customerId, query)
    return toProjectListResponse(result)
  } catch (error) {
    handleProjectRouteError(event, error)
  }
})
