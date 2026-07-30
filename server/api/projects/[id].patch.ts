import { validateProjectId, validateUpdateProjectInput } from '~/lib/project/project.validation'
import { toProjectResponse } from '~/types/project'
import { requireTenantContext } from '../../utils/tenant-context'
import { assertProjectDatabaseConfigured, getProjectService } from '../../utils/project-services'
import { handleProjectRouteError } from '../../utils/project-route-error'
import { updateE2eMockProject } from '../../utils/e2e-projects'
import { hasE2eMockSession } from '../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  const id = validateProjectId(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const input = validateUpdateProjectInput(body as Record<string, unknown>)

  if (hasE2eMockSession(event)) {
    const project = updateE2eMockProject(id, input)
    if (!project) {
      throw createError({ statusCode: 404 })
    }
    return project
  }

  assertProjectDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const projectService = getProjectService()
    const project = await projectService.updateProject(tenant, id, input)
    return toProjectResponse(project)
  } catch (error) {
    handleProjectRouteError(event, error)
  }
})
