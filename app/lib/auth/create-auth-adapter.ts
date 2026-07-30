import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { WebSocketLikeConstructor } from '@supabase/realtime-js'
import type { H3Event } from 'h3'
import WebSocket from 'ws'
import type { AuthPort } from './auth.port'
import { AuthError } from './auth.errors'
import { SupabaseAuthAdapter } from './supabase.auth.adapter'
import { createSupabaseCookieStorage } from './supabase-cookie-storage'

export interface AuthAdapterConfig {
  supabaseUrl: string
  supabaseAnonKey: string
}

export function isAuthConfigured(config: AuthAdapterConfig): boolean {
  return Boolean(config.supabaseUrl.trim() && config.supabaseAnonKey.trim())
}

function createSupabaseClient(
  config: AuthAdapterConfig,
  storage?: ReturnType<typeof createSupabaseCookieStorage>,
): SupabaseClient {
  return createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: {
      flowType: 'pkce',
      autoRefreshToken: false,
      // Custom storage is only wired when persistSession is true. OAuth PKCE
      // verifiers must survive the redirect round-trip via cookies.
      persistSession: storage !== undefined,
      detectSessionInUrl: false,
      storage: storage ?? undefined,
    },
    // Auth-only server client — Realtime is unused but must receive a WebSocket
    // implementation when Nitro does not expose the Node.js 22 global WebSocket.
    realtime: {
      transport: WebSocket as unknown as WebSocketLikeConstructor,
    },
  })
}

export function createAuthAdapter(config: AuthAdapterConfig): AuthPort {
  if (!isAuthConfigured(config)) {
    throw new AuthError('AUTH_CONFIGURATION_ERROR')
  }

  return new SupabaseAuthAdapter(createSupabaseClient(config))
}

export function createAuthAdapterForEvent(config: AuthAdapterConfig, event: H3Event): AuthPort {
  if (!isAuthConfigured(config)) {
    throw new AuthError('AUTH_CONFIGURATION_ERROR')
  }

  const storage = createSupabaseCookieStorage(event)
  return new SupabaseAuthAdapter(createSupabaseClient(config, storage))
}
