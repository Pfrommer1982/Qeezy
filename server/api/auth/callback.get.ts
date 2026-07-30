import { ROUTES } from '~/config/routes'
import { AuthError } from '~/lib/auth/auth.errors'
import {
  getAuthorizationServiceForEvent,
  isSupabaseAuthConfigured,
} from '../../utils/auth-services'
import {
  getMembershipService,
  isCompanyDatabaseConfigured,
} from '../../utils/company-services'
import { handleOAuthCallback, validateOAuthCode } from '../../utils/auth-handlers'
import { clearSupabaseOAuthStorage } from '~/lib/auth/supabase-cookie-storage'
import { persistSession } from '../../utils/session'

export default defineEventHandler(async (event) => {
  if (!isSupabaseAuthConfigured()) {
    return sendRedirect(event, `${ROUTES.LOGIN}?error=oauth`)
  }

  const query = getQuery(event)

  if (query.error) {
    const reason = typeof query.error_description === 'string' ? query.error_description : 'provider'
    return sendRedirect(event, `${ROUTES.LOGIN}?error=oauth&reason=${encodeURIComponent(reason)}`)
  }

  try {
    const code = validateOAuthCode(query as Record<string, unknown>)
    const authService = getAuthorizationServiceForEvent(event)
    const session = await handleOAuthCallback(authService, code)

    persistSession(event, session)
    clearSupabaseOAuthStorage(event)

    if (isCompanyDatabaseConfigured()) {
      await getMembershipService().ensureAppUser(session.user)
    }

    return sendRedirect(event, ROUTES.DASHBOARD)
  } catch (error) {
    clearSupabaseOAuthStorage(event)

    if (error instanceof AuthError) {
      const reason =
        import.meta.dev && error.message
          ? `${error.code}:${error.message}`
          : error.code
      return sendRedirect(
        event,
        `${ROUTES.LOGIN}?error=oauth&reason=${encodeURIComponent(reason)}`,
      )
    }
    throw error
  }
})
