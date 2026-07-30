import {
  handleAuthRouteError,
} from '../../utils/auth-route-error'
import { isSupabaseAuthConfigured, getAuthorizationService } from '../../utils/auth-services'
import { handleResolveSession, handleSessionResponse } from '../../utils/auth-handlers'
import {
  getE2eMockSessionResponse,
  hasE2eMockSession,
} from '../../utils/e2e-auth'
import { persistSession, readSessionCookies } from '../../utils/session'

export default defineEventHandler(async (event) => {
  if (hasE2eMockSession(event)) {
    return getE2eMockSessionResponse()
  }

  if (!isSupabaseAuthConfigured()) {
    return { user: null, expiresAt: null }
  }

  try {
    const authService = getAuthorizationService()
    const cookies = readSessionCookies(event)
    const { session, refreshed } = await handleResolveSession(authService, cookies)

    if (refreshed) {
      persistSession(event, session)
    }

    if (!session) {
      persistSession(event, null)
    }

    return handleSessionResponse(authService, session)
  } catch (error) {
    handleAuthRouteError(event, error)
  }
})
