import type { H3Event } from 'h3'
import {
  createAuthAdapter,
  createAuthAdapterForEvent,
  isAuthConfigured,
} from '~/lib/auth/create-auth-adapter'
import { AuthRepository } from '~/services/auth/auth.repository'
import { AuthorizationService } from '~/services/auth/authorization.service'

let authorizationService: AuthorizationService | null = null

function getAuthConfig() {
  const config = useRuntimeConfig()

  return {
    supabaseUrl: config.supabaseUrl || config.public.supabaseUrl,
    supabaseAnonKey:
      config.supabaseAnonKey ||
      config.public.supabaseAnonKey ||
      config.supabasePublishableKey,
  }
}

export function isSupabaseAuthConfigured(): boolean {
  return isAuthConfigured(getAuthConfig())
}

export function getAuthorizationService(): AuthorizationService {
  if (!authorizationService) {
    const adapter = createAuthAdapter(getAuthConfig())
    const repository = new AuthRepository(adapter)
    authorizationService = new AuthorizationService(repository)
  }
  return authorizationService
}

export function getAuthorizationServiceForEvent(event: H3Event): AuthorizationService {
  const adapter = createAuthAdapterForEvent(getAuthConfig(), event)
  const repository = new AuthRepository(adapter)
  return new AuthorizationService(repository)
}

export function resetAuthServicesForTests(): void {
  authorizationService = null
}
