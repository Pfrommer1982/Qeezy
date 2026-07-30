import { validateProjectId, validateProjectStatus } from '~/lib/project/project.validation'
import { toProjectResponse } from '~/types/project'
import { requireTenantContext } from '../../../utils/tenant-context'
import { assertProjectDatabaseConfigured, getProjectService } from '../../../utils/project-services'
import { handleProjectRouteError } from '../../../utils/project-route-error'
import { transitionE2eMockProjectStatus } from '../../../utils/e2e-projects'
import { hasE2eMockSession } from '../../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  const id = validateProjectId(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const status = validateProjectStatus(body?.status)

  if (hasE2eMockSession(event)) {
    const project = transitionE2eMockProjectStatus(id, status)
    if (!project) {
      throw createError({ statusCode: 404 })
    }
    return project
  }

  assertProjectDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const projectService = getProjectService()
    const project = await projectService.transitionProjectStatus(tenant, id, status)
    return toProjectResponse(project)
  } catch (error) {
    handleProjectRouteError(event, error)
  }
})
