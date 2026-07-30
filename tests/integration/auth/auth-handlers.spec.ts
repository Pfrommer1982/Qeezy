import { describe, expect, it } from 'vitest'
import {
  handleForgotPassword,
  handleGoogleSignIn,
  handleOAuthCallback,
  handleResetPassword,
  handleResolveSession,
  handleSessionResponse,
  handleSignIn,
  handleSignOut,
  validateCredentials,
  validateEmail,
  handleRecoveryInit,
  validateNewPassword,
  validateRecoveryExchange,
  validateOAuthCode,
  validateSignUp,
} from '../../../server/utils/auth-handlers'
import { AuthorizationService } from '../../../app/services/auth/authorization.service'
import type { AuthRepository } from '../../../app/services/auth/auth.repository'
import { vi } from 'vitest'
import { AuthError } from '../../../app/lib/auth/auth.errors'

function createAuthService(repository: Partial<AuthRepository>): AuthorizationService {
  return new AuthorizationService(repository as AuthRepository)
}

describe('auth-handlers', () => {
  it('validates credentials', () => {
    expect(validateCredentials({ email: ' A@B.C ', password: 'secret' })).toEqual({
      email: 'a@b.c',
      password: 'secret',
    })
  })

  it('rejects invalid credentials', () => {
    expect(() => validateCredentials({ email: '', password: '' })).toThrow(AuthError)
  })

  it('validates signup input with optional name', () => {
    expect(validateSignUp({ email: 'a@b.c', password: 'secret', name: ' Demo ' })).toEqual({
      email: 'a@b.c',
      password: 'secret',
      name: 'Demo',
    })
  })

  it('validates new password payload', () => {
    expect(validateNewPassword({ password: '12345678' })).toBe('12345678')
  })

  it('validates recovery exchange payload', () => {
    expect(
      validateRecoveryExchange({
        accessToken: 'access',
        refreshToken: 'refresh',
      }),
    ).toEqual({
      accessToken: 'access',
      refreshToken: 'refresh',
    })
  })

  it('delegates recovery init to authorization service', async () => {
    const validateRecoveryTokens = vi.fn().mockResolvedValue(undefined)
    const authService = createAuthService({ validateRecoveryTokens })

    await handleRecoveryInit(authService, 'access', 'refresh')

    expect(validateRecoveryTokens).toHaveBeenCalledWith('access', 'refresh')
  })

  it('validates email for forgot password', () => {
    expect(validateEmail({ email: ' user@example.com ' })).toBe('user@example.com')
  })

  it('delegates sign in to authorization service', async () => {
    const session = {
      accessToken: 'access',
      refreshToken: 'refresh',
      expiresAt: 123,
      user: { id: '1', email: 'a@b.c', emailConfirmed: true },
    }
    const authService = createAuthService({
      signIn: vi.fn().mockResolvedValue(session),
    })

    const result = await handleSignIn(authService, { email: 'a@b.c', password: 'secret' })
    expect(result).toEqual(session)
  })

  it('delegates sign out with session tokens when available', async () => {
    const signOut = vi.fn().mockResolvedValue(undefined)
    const authService = createAuthService({ signOut })

    await handleSignOut(authService, {
      accessToken: 'access',
      refreshToken: 'refresh',
    })

    expect(signOut).toHaveBeenCalledWith({
      accessToken: 'access',
      refreshToken: 'refresh',
    })
  })

  it('delegates sign out without tokens when cookies are missing', async () => {
    const signOut = vi.fn().mockResolvedValue(undefined)
    const authService = createAuthService({ signOut })

    await handleSignOut(authService, {})

    expect(signOut).toHaveBeenCalledWith(undefined)
  })

  it('resolves session and detects refresh', async () => {
    const session = {
      accessToken: 'new-access',
      refreshToken: 'refresh',
      expiresAt: 123,
      user: { id: '1', email: 'a@b.c', emailConfirmed: true },
    }

    const expiredPayload = Buffer.from(JSON.stringify({ exp: 1 })).toString('base64url')
    const expiredToken = `header.${expiredPayload}.signature`

    const authService = createAuthService({
      getUser: vi.fn(),
      refreshSession: vi.fn().mockResolvedValue(session),
    })

    const result = await handleResolveSession(authService, {
      accessToken: expiredToken,
      refreshToken: 'refresh',
    })

    expect(result.session).toEqual(session)
    expect(result.refreshed).toBe(true)
  })

  it('returns session response', () => {
    const authService = createAuthService({})
    const response = handleSessionResponse(authService, null)
    expect(response).toEqual({ user: null, expiresAt: null })
  })

  it('handles forgot password', async () => {
    const resetPasswordForEmail = vi.fn().mockResolvedValue(undefined)
    const authService = createAuthService({ resetPasswordForEmail })

    await handleForgotPassword(authService, 'a@b.c', 'http://localhost/reset-password')
    expect(resetPasswordForEmail).toHaveBeenCalledWith('a@b.c', 'http://localhost/reset-password')
  })

  it('handles reset password', async () => {
    const updatePassword = vi.fn().mockResolvedValue(undefined)
    const authService = createAuthService({ updatePassword })

    await handleResetPassword(authService, {
      password: '12345678',
      accessToken: 'access',
      refreshToken: 'refresh',
    })

    expect(updatePassword).toHaveBeenCalled()
  })

  it('handles Google sign-in URL', async () => {
    const getGoogleSignInUrl = vi.fn().mockResolvedValue('https://accounts.google.com/o/oauth2/auth')
    const authService = createAuthService({ getGoogleSignInUrl })

    const url = await handleGoogleSignIn(authService, 'http://localhost:3000/api/auth/callback')
    expect(url).toBe('https://accounts.google.com/o/oauth2/auth')
  })

  it('handles OAuth callback', async () => {
    const session = {
      accessToken: 'oauth-access',
      refreshToken: 'oauth-refresh',
      expiresAt: 123,
      user: { id: '1', email: 'a@b.c', emailConfirmed: true },
    }
    const exchangeOAuthCode = vi.fn().mockResolvedValue(session)
    const authService = createAuthService({ exchangeOAuthCode })

    const result = await handleOAuthCallback(authService, 'auth-code')
    expect(result).toEqual(session)
  })

  it('validates OAuth code', () => {
    expect(validateOAuthCode({ code: ' abc ' })).toBe('abc')
    expect(() => validateOAuthCode({})).toThrow(AuthError)
  })
})
