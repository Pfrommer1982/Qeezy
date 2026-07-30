import { validateProjectId } from '~/lib/project/project.validation'
import { toProjectResponse } from '~/types/project'
import { requireTenantContext } from '../../../utils/tenant-context'
import { assertProjectDatabaseConfigured, getProjectService } from '../../../utils/project-services'
import { handleProjectRouteError } from '../../../utils/project-route-error'
import { restoreE2eMockProject } from '../../../utils/e2e-projects'
import { hasE2eMockSession } from '../../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  const id = validateProjectId(getRouterParam(event, 'id'))

  if (hasE2eMockSession(event)) {
    const project = restoreE2eMockProject(id)
    if (!project) {
      throw createError({ statusCode: 404 })
    }
    return project
  }

  assertProjectDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const projectService = getProjectService()
    const project = await projectService.restoreProject(tenant, id)
    return toProjectResponse(project)
  } catch (error) {
    handleProjectRouteError(event, error)
  }
})
