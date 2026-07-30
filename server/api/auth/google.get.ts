import {
  assertSupabaseAuthConfigured,
  handleAuthRouteError,
} from '../../utils/auth-route-error'
import { enforceAuthRateLimit } from '../../utils/auth-rate-limit'
import {
  getAuthorizationServiceForEvent,
} from '../../utils/auth-services'
import { handleGoogleSignIn } from '../../utils/auth-handlers'

export default defineEventHandler(async (event) => {
  assertSupabaseAuthConfigured(event)

  try {
    enforceAuthRateLimit(event, 'oauth-init')

    const requestUrl = getRequestURL(event)
    const callbackUrl = `${requestUrl.origin}/api/auth/callback`
    const authService = getAuthorizationServiceForEvent(event)
    const signInUrl = await handleGoogleSignIn(authService, callbackUrl)

    return sendRedirect(event, signInUrl)
  } catch (error) {
    handleAuthRouteError(event, error)
  }
})
