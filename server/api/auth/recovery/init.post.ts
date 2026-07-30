import {
  assertSupabaseAuthConfigured,
  handleAuthRouteError,
} from '../../../utils/auth-route-error'
import { enforceAuthRateLimit } from '../../../utils/auth-rate-limit'
import { getAuthorizationService } from '../../../utils/auth-services'
import {
  handleRecoveryInit,
  validateRecoveryExchange,
} from '../../../utils/auth-handlers'
import {
  createRecoveryNonce,
  persistRecoveryState,
  clearRecoveryState,
} from '../../../utils/recovery-session'

export default defineEventHandler(async (event) => {
  assertSupabaseAuthConfigured(event)

  try {
    enforceAuthRateLimit(event, 'recovery-init')

    const body = await readBody(event)
    const { accessToken, refreshToken } = validateRecoveryExchange(body)
    const authService = getAuthorizationService()

    await handleRecoveryInit(authService, accessToken, refreshToken)

    const nonce = createRecoveryNonce()
    persistRecoveryState(event, accessToken, refreshToken, nonce)

    return { active: true }
  } catch (error) {
    clearRecoveryState(event)
    handleAuthRouteError(event, error)
  }
})
