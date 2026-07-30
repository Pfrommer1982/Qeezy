import type { AuthStatus, SessionResponse } from '~/types/auth'

export function useSession() {
  const session = useState<SessionResponse | null>('auth-session', () => null)
  const status = useState<AuthStatus>('auth-status', () => 'idle')
  const requestFetch = useRequestFetch()

  let ensureSessionPromise: Promise<SessionResponse> | null = null

  const isAuthenticated = computed(() => status.value === 'authenticated' && Boolean(session.value?.user))
  const isLoading = computed(() => status.value === 'loading')

  async function fetchSession(): Promise<SessionResponse> {
    status.value = 'loading'

    try {
      const response = await requestFetch<SessionResponse>('/api/auth/session')
      session.value = response
      status.value = response.user ? 'authenticated' : 'unauthenticated'
      return response
    } catch {
      session.value = { user: null, expiresAt: null }
      status.value = 'unauthenticated'
      return session.value
    }
  }

  async function ensureSession(): Promise<SessionResponse> {
    if (status.value === 'authenticated' || status.value === 'unauthenticated') {
      return session.value ?? { user: null, expiresAt: null }
    }

    if (!ensureSessionPromise) {
      ensureSessionPromise = fetchSession().finally(() => {
        ensureSessionPromise = null
      })
    }

    return ensureSessionPromise
  }

  async function refreshSession(): Promise<SessionResponse | null> {
    status.value = 'loading'

    try {
      const response = await requestFetch<{ user: SessionResponse['user']; expiresAt: number | null }>(
        '/api/auth/refresh',
        { method: 'POST' },
      )
      session.value = { user: response.user, expiresAt: response.expiresAt }
      status.value = 'authenticated'
      return session.value
    } catch {
      session.value = { user: null, expiresAt: null }
      status.value = 'unauthenticated'
      return null
    }
  }

  function setSession(response: SessionResponse): void {
    session.value = response
    status.value = response.user ? 'authenticated' : 'unauthenticated'
  }

  function clearSessionState(): void {
    session.value = { user: null, expiresAt: null }
    status.value = 'unauthenticated'
  }

  return {
    session,
    status,
    isAuthenticated,
    isLoading,
    fetchSession,
    ensureSession,
    refreshSession,
    setSession,
    clearSessionState,
  }
}
