import {
  assertSupabaseAuthConfigured,
  handleAuthRouteError,
} from '../../utils/auth-route-error'
import { enforceAuthRateLimit } from '../../utils/auth-rate-limit'
import { getAuthorizationService } from '../../utils/auth-services'
import { handleForgotPassword, validateEmail } from '../../utils/auth-handlers'

export default defineEventHandler(async (event) => {
  assertSupabaseAuthConfigured(event)

  try {
    const body = await readBody(event)
    let email: string

    try {
      email = validateEmail(body)
    } catch {
      return { success: true }
    }

    enforceAuthRateLimit(event, 'forgot-password', email)

    const config = useRuntimeConfig()
    const redirectTo = `${config.public.siteUrl}${config.public.resetPasswordPath}`

    const authService = getAuthorizationService()

    try {
      await handleForgotPassword(authService, email, redirectTo)
    } catch {
      // Do not reveal whether the account exists.
    }

    return { success: true }
  } catch (error) {
    handleAuthRouteError(event, error)
  }
})
