import {
  assertSupabaseAuthConfigured,
  handleAuthRouteError,
} from '../../utils/auth-route-error'
import { getAuthorizationService } from '../../utils/auth-services'
import { handleSignOut } from '../../utils/auth-handlers'
import { clearSessionCookies, readSessionCookies } from '../../utils/session'

export default defineEventHandler(async (event) => {
  assertSupabaseAuthConfigured(event)

  try {
    const authService = getAuthorizationService()
    const cookies = readSessionCookies(event)

    await handleSignOut(authService, cookies)
    clearSessionCookies(event)

    return { success: true }
  } catch (error) {
    handleAuthRouteError(event, error)
  }
})
