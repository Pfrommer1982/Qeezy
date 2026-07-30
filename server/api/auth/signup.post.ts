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
import { handleSignUp, validateSignUp } from '../../utils/auth-handlers'
import { persistSession } from '../../utils/session'

export default defineEventHandler(async (event) => {
  assertSupabaseAuthConfigured(event)

  try {
    enforceAuthRateLimit(event, 'signup')

    const body = await readBody(event)
    const authService = getAuthorizationService()
    const input = validateSignUp(body)
    const session = await handleSignUp(authService, input)

    persistSession(event, session)

    let appUserId: string | null = null
    if (isCompanyDatabaseConfigured()) {
      const appUser = await getMembershipService().ensureAppUser(session.user, input.name)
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
