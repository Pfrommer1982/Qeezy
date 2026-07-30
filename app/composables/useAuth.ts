import type { SessionResponse } from '~/types/auth'
import { resolvePostLoginPath } from '~/utils/auth-routes'

interface ApiErrorResponse {
  error?: {
    message?: string
  }
}

function extractErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = (error as { data?: ApiErrorResponse }).data
    if (data?.error?.message) {
      return data.error.message
    }
  }

  return fallback
}

export function useAuth() {
  const { t } = useI18n()
  const { setSession, clearSessionState } = useSession()
  const loading = ref(false)
  const error = ref<string | null>(null)
  const requestFetch = useRequestFetch()

  function clearError(): void {
    error.value = null
  }

  async function login(email: string, password: string): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      const response = await requestFetch<SessionResponse>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })

      setSession(response)
      return true
    } catch (err) {
      error.value = extractErrorMessage(err, t('auth.errors.generic'))
      return false
    } finally {
      loading.value = false
    }
  }

  async function signup(email: string, password: string, name?: string): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      const response = await requestFetch<SessionResponse>('/api/auth/signup', {
        method: 'POST',
        body: { email, password, name },
      })

      setSession(response)
      return true
    } catch (err) {
      error.value = extractErrorMessage(err, t('auth.errors.generic'))
      return false
    } finally {
      loading.value = false
    }
  }

  async function logout(): Promise<void> {
    loading.value = true
    error.value = null

    try {
      await requestFetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // Always clear local session even if the server call fails.
    } finally {
      clearSessionState()
      loading.value = false
    }
  }

  async function forgotPassword(email: string): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      await requestFetch('/api/auth/forgot-password', {
        method: 'POST',
        body: { email },
      })
      return true
    } catch (err) {
      error.value = extractErrorMessage(err, t('auth.errors.generic'))
      return false
    } finally {
      loading.value = false
    }
  }

  async function initRecovery(accessToken: string, refreshToken: string): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      await requestFetch('/api/auth/recovery/init', {
        method: 'POST',
        body: { accessToken, refreshToken },
      })
      return true
    } catch {
      error.value = t('auth.resetPassword.invalidLink')
      return false
    } finally {
      loading.value = false
    }
  }

  async function checkRecoveryStatus(): Promise<boolean> {
    try {
      const response = await requestFetch<{ active: boolean }>('/api/auth/recovery/status')
      return response.active
    } catch {
      return false
    }
  }

  async function resetPassword(password: string): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      await requestFetch('/api/auth/reset-password', {
        method: 'POST',
        body: { password },
      })
      clearSessionState()
      return true
    } catch (err) {
      error.value = extractErrorMessage(err, t('auth.resetPassword.invalidLink'))
      return false
    } finally {
      loading.value = false
    }
  }

  function loginWithGoogle(): void {
    clearError()
    window.location.href = '/api/auth/google'
  }

  function resolveLoginRedirect(route: { query: Record<string, unknown> }, dashboardPath: string): string {
    const requested =
      typeof route.query.redirect === 'string' ? route.query.redirect : undefined
    return resolvePostLoginPath(requested, dashboardPath)
  }

  return {
    loading: readonly(loading),
    error: readonly(error),
    clearError,
    login,
    signup,
    logout,
    forgotPassword,
    initRecovery,
    checkRecoveryStatus,
    resetPassword,
    loginWithGoogle,
    resolveLoginRedirect,
  }
}
