import { validateCreateProjectInput } from '~/lib/project/project.validation'
import { toProjectResponse } from '~/types/project'
import { requireTenantContext } from '../../utils/tenant-context'
import { assertProjectDatabaseConfigured, getProjectService } from '../../utils/project-services'
import { handleProjectRouteError } from '../../utils/project-route-error'
import { createE2eMockProject } from '../../utils/e2e-projects'
import { hasE2eMockSession } from '../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  if (hasE2eMockSession(event)) {
    const body = await readBody(event)
    const input = validateCreateProjectInput(body as Record<string, unknown>)
    return createE2eMockProject(input)
  }

  assertProjectDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const body = await readBody(event)
    const input = validateCreateProjectInput(body as Record<string, unknown>)
    const projectService = getProjectService()
    const project = await projectService.createProject(tenant, input)
    return toProjectResponse(project)
  } catch (error) {
    handleProjectRouteError(event, error)
  }
})
