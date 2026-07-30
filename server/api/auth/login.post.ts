import {
  assertSupabaseAuthConfigured,
  handleAuthRouteError,
} from '../../utils/auth-route-error'
import { enforceAuthRateLimit } from '../../utils/auth-rate-limit'
import { getAuthorizationService } from '../../utils/auth-services'
import {
  getMembershipService,
  isCompanyDatabaseConfigured,
} from '../../utils/company-services'
import { handleSignIn, validateCredentials } from '../../utils/auth-handlers'
import { persistSession } from '../../utils/session'

export default defineEventHandler(async (event) => {
  assertSupabaseAuthConfigured(event)

  try {
    const body = await readBody(event)
    const credentials = validateCredentials(body)
    enforceAuthRateLimit(event, 'login', credentials.email)

    const authService = getAuthorizationService()
    const session = await handleSignIn(authService, credentials)

    persistSession(event, session)

    let appUserId: string | null = null
    if (isCompanyDatabaseConfigured()) {
      const appUser = await getMembershipService().ensureAppUser(session.user)
      appUserId = appUser.id
    }

    return {
      user: session.user,
      expiresAt: session.expiresAt,
      appUserId,
    }
  } catch (error) {
    handleAuthRouteError(event, error)
  }
})
