import { describe, expect, it, vi } from 'vitest'
import { SupabaseAuthAdapter } from '../../../../app/lib/auth/supabase.auth.adapter'
import { AuthError } from '../../../../app/lib/auth/auth.errors'

function createMockClient(overrides: Record<string, unknown> = {}) {
  return {
    auth: {
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      getUser: vi.fn(),
      refreshSession: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      setSession: vi.fn(),
      updateUser: vi.fn(),
      ...overrides,
    },
  }
}

describe('SupabaseAuthAdapter', () => {
  it('signs in and maps session data', async () => {
    const client = createMockClient()
    client.auth.signInWithPassword.mockResolvedValue({
      data: {
        session: {
          access_token: 'access',
          refresh_token: 'refresh',
          expires_at: 1234567890,
        },
        user: {
          id: 'user-1',
          email: 'demo@qeezy.dev',
          email_confirmed_at: '2026-01-01',
        },
      },
      error: null,
    })

    const adapter = new SupabaseAuthAdapter(client as never)
    const session = await adapter.signIn({ email: 'demo@qeezy.dev', password: 'secret' })

    expect(session.accessToken).toBe('access')
    expect(session.user.email).toBe('demo@qeezy.dev')
  })

  it('throws email-not-confirmed on signup without session', async () => {
    const client = createMockClient()
    client.auth.signUp.mockResolvedValue({
      data: {
        session: null,
        user: {
          id: 'user-1',
          email: 'demo@qeezy.dev',
          email_confirmed_at: null,
        },
      },
      error: null,
    })

    const adapter = new SupabaseAuthAdapter(client as never)

    await expect(adapter.signUp({ email: 'demo@qeezy.dev', password: 'secret' })).rejects.toMatchObject({
      code: 'AUTH_EMAIL_NOT_CONFIRMED',
    })
  })

  it('validates recovery tokens through Supabase session lookup', async () => {
    const client = createMockClient()
    client.auth.setSession.mockResolvedValue({ data: { session: {}, user: {} }, error: null })
    client.auth.getUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'demo@qeezy.dev', email_confirmed_at: '2026-01-01' } },
      error: null,
    })

    const adapter = new SupabaseAuthAdapter(client as never)
    await adapter.validateRecoveryTokens('access', 'refresh')

    expect(client.auth.setSession).toHaveBeenCalled()
    expect(client.auth.getUser).toHaveBeenCalled()
  })

  it('revokes Supabase session on sign out when tokens are provided', async () => {
    const client = createMockClient()
    client.auth.setSession.mockResolvedValue({ data: { session: {}, user: {} }, error: null })
    client.auth.signOut.mockResolvedValue({ error: null })

    const adapter = new SupabaseAuthAdapter(client as never)
    await adapter.signOut({ accessToken: 'access', refreshToken: 'refresh' })

    expect(client.auth.signOut).toHaveBeenCalledWith({ scope: 'global' })
  })

  it('exchanges OAuth code for session', async () => {
    const client = createMockClient()
    client.auth.exchangeCodeForSession = vi.fn().mockResolvedValue({
      data: {
        session: {
          access_token: 'oauth-access',
          refresh_token: 'oauth-refresh',
          expires_at: 1234567890,
        },
        user: {
          id: 'user-google',
          email: 'user@gmail.com',
          email_confirmed_at: '2026-01-01',
        },
      },
      error: null,
    })

    const adapter = new SupabaseAuthAdapter(client as never)
    const session = await adapter.exchangeOAuthCode('auth-code')

    expect(session.accessToken).toBe('oauth-access')
  })
})
