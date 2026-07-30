import { describe, expect, it, vi } from 'vitest'
import { AuthRepository } from '../../../../app/services/auth/auth.repository'
import type { AuthPort } from '../../../../app/lib/auth/auth.port'

describe('AuthRepository', () => {
  it('delegates signIn to auth port', async () => {
    const authPort: AuthPort = {
      signUp: vi.fn(),
      signIn: vi.fn().mockResolvedValue({
        accessToken: 'access',
        refreshToken: 'refresh',
        expiresAt: 123,
        user: { id: '1', email: 'a@b.c', emailConfirmed: true },
      }),
      signOut: vi.fn(),
      getUser: vi.fn(),
      refreshSession: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      updatePassword: vi.fn(),
      getGoogleSignInUrl: vi.fn(),
      exchangeOAuthCode: vi.fn(),
    }

    const repository = new AuthRepository(authPort)
    const session = await repository.signIn({ email: 'a@b.c', password: 'pw' })

    expect(authPort.signIn).toHaveBeenCalledWith({ email: 'a@b.c', password: 'pw' })
    expect(session.user.email).toBe('a@b.c')
  })
})
