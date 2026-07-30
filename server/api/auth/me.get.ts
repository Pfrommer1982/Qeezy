import { AuthError } from '~/lib/auth/auth.errors'
import {
  assertSupabaseAuthConfigured,
  handleAuthRouteError,
} from '../../utils/auth-route-error'
import { getAuthorizationService } from '../../utils/auth-services'
import {
  getMembershipService,
  isCompanyDatabaseConfigured,
} from '../../utils/company-services'
import { permissionsForRole } from '~/services/authorization/permissions'
import { resolveTenantContext, requireAuthenticatedUser } from '../../utils/tenant-context'
import { handleResolveSession } from '../../utils/auth-handlers'
import {
  getE2eMockSessionResponse,
  hasE2eMockSession,
} from '../../utils/e2e-auth'
import { persistSession, readSessionCookies } from '../../utils/session'

export default defineEventHandler(async (event) => {
  if (hasE2eMockSession(event)) {
    const mockSession = getE2eMockSessionResponse()
    return {
      ...mockSession,
      appUserId: 'e2e-app-user-id',
      tenant: {
        role: 'OWNER',
        permissions: [...permissionsForRole('OWNER')],
      },
    }
  }

  assertSupabaseAuthConfigured(event)

  try {
    const authService = getAuthorizationService()
    const cookies = readSessionCookies(event)
    const { session, refreshed } = await handleResolveSession(authService, cookies)

    if (refreshed) {
      persistSession(event, session)
    }

    if (!session) {
      persistSession(event, null)
      throw new AuthError('AUTH_NOT_AUTHENTICATED')
    }

    let appUserId: string | null = null
    let tenant: { role: string; permissions: string[] } | null = null

    if (isCompanyDatabaseConfigured()) {
      const authUser = requireAuthenticatedUser(event)
      const appUser = await getMembershipService().ensureAppUser(authUser)
      appUserId = appUser.id

      const tenantContext = await resolveTenantContext(event)
      if (tenantContext) {
        tenant = {
          role: tenantContext.role,
          permissions: [...permissionsForRole(tenantContext.role)],
        }
      }
    }

    return {
      user: session.user,
      expiresAt: session.expiresAt,
      appUserId,
      tenant,
    }
  } catch (error) {
    handleAuthRouteError(event, error)
  }
})
