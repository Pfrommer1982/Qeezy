import { isPublicApiPath } from '~/utils/auth-api'
import { AuthError } from '~/lib/auth/auth.errors'
import { mapAuthErrorToApiError, sendApiError } from '../utils/api-error'
import { getAuthorizationService, isSupabaseAuthConfigured } from '../utils/auth-services'
import { handleResolveSession } from '../utils/auth-handlers'
import {
  getE2eMockSessionResponse,
  hasE2eMockSession,
} from '../utils/e2e-auth'
import { persistSession, readSessionCookies } from '../utils/session'

export default defineEventHandler(async (event) => {
  const path = event.path ?? ''

  if (!path.startsWith('/api/') || isPublicApiPath(path)) {
    return
  }

  if (hasE2eMockSession(event)) {
    const mockSession = getE2eMockSessionResponse()
    if (mockSession.user) {
      event.context.auth = {
        user: mockSession.user,
        accessToken: 'e2e-mock-access-token',
      }
    }
    return
  }

  if (!isSupabaseAuthConfigured()) {
    const apiError = mapAuthErrorToApiError(new AuthError('AUTH_CONFIGURATION_ERROR'))
    sendApiError(event, apiError)
    throw createError({ statusCode: apiError.statusCode, data: apiError.toJSON() })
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
      const apiError = mapAuthErrorToApiError(new AuthError('AUTH_NOT_AUTHENTICATED'))
      sendApiError(event, apiError)
      throw createError({ statusCode: apiError.statusCode, data: apiError.toJSON() })
    }

    event.context.auth = {
      user: session.user,
      accessToken: session.accessToken,
    }
  } catch (error) {
    if (error instanceof AuthError) {
      const apiError = mapAuthErrorToApiError(error)
      sendApiError(event, apiError)
      throw createError({ statusCode: apiError.statusCode, data: apiError.toJSON() })
    }
    throw error
  }
})
