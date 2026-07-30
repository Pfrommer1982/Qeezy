import { isPublicApiPath } from '~/utils/auth-api'
import { hasE2eMockSession } from '../utils/e2e-auth'
import { resolveTenantContext } from '../utils/tenant-context'
import { isTenantOptionalPath } from '../utils/tenant-paths'

export default defineEventHandler(async (event) => {
  const path = event.path ?? ''

  if (!path.startsWith('/api/') || isPublicApiPath(path) || isTenantOptionalPath(path)) {
    return
  }

  if (hasE2eMockSession(event)) {
    return
  }

  if (!event.context.auth?.user) {
    return
  }

  await resolveTenantContext(event)
})
