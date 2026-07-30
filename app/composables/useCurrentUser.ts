import type { AuthUser } from '~/types/auth'

export function useCurrentUser() {
  const { session, isAuthenticated, isLoading } = useSession()

  const user = computed<AuthUser | null>(() => session.value?.user ?? null)

  return {
    user,
    isAuthenticated,
    isLoading,
  }
}
