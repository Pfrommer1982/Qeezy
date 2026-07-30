import { AuthError } from '~/lib/auth/auth.errors'
import {
  assertSupabaseAuthConfigured,
  handleAuthRouteError,
} from '../../utils/auth-route-error'
import { enforceAuthRateLimit } from '../../utils/auth-rate-limit'
import { getAuthorizationService } from '../../utils/auth-services'
import { handleResetPassword, validateNewPassword } from '../../utils/auth-handlers'
import {
  clearRecoveryState,
  finalizeRecoveryState,
  readRecoveryState,
} from '../../utils/recovery-session'
import { clearSessionCookies } from '../../utils/session'

export default defineEventHandler(async (event) => {
  assertSupabaseAuthConfigured(event)

  try {
    enforceAuthRateLimit(event, 'reset-password')

    const recovery = readRecoveryState(event)
    if (!recovery) {
      throw new AuthError('AUTH_RECOVERY_INVALID')
    }

    const body = await readBody(event)
    const password = validateNewPassword(body)
    const authService = getAuthorizationService()

    await handleResetPassword(authService, {
      password,
      accessToken: recovery.accessToken,
      refreshToken: recovery.refreshToken,
    })

    clearSessionCookies(event)
    finalizeRecoveryState(event, recovery.nonce)

    return { success: true }
  } catch (error) {
    if (error instanceof AuthError && error.code === 'AUTH_RECOVERY_INVALID') {
      clearRecoveryState(event)
    }
    handleAuthRouteError(event, error)
  }
})
