import {
  assertSupabaseAuthConfigured,
  handleAuthRouteError,
} from '../../utils/auth-route-error'
import { getAuthorizationService } from '../../utils/auth-services'
import { handleRefreshSession } from '../../utils/auth-handlers'
import { persistSession, readSessionCookies } from '../../utils/session'

export default defineEventHandler(async (event) => {
  assertSupabaseAuthConfigured(event)

  try {
    const authService = getAuthorizationService()
    const cookies = readSessionCookies(event)
    const session = await handleRefreshSession(authService, cookies)

    persistSession(event, session)

    return {
      user: session.user,
      expiresAt: session.expiresAt,
    }
  } catch (error) {
    persistSession(event, null)
    handleAuthRouteError(event, error)
  }
})
