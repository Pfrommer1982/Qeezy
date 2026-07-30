import { describe, expect, it, vi } from 'vitest'
import { AuthorizationService } from '../../../../app/services/auth/authorization.service'
import type { AuthRepository } from '../../../../app/services/auth/auth.repository'
import { AuthError } from '../../../../app/lib/auth/auth.errors'
import type { AuthSession } from '../../../../app/types/auth'

function createFutureJwt(): string {
  const exp = Math.floor(Date.now() / 1000) + 3600
  const payload = Buffer.from(JSON.stringify({ exp })).toString('base64url')
  return `header.${payload}.signature`
}

function createRepository(overrides: Partial<AuthRepository> = {}): AuthRepository {
  return {
    signUp: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
    getUser: vi.fn(),
    refreshSession: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    updatePassword: vi.fn(),
    ...overrides,
  } as unknown as AuthRepository
}

describe('AuthorizationService', () => {
  it('returns session response for authenticated user', () => {
    const service = new AuthorizationService(createRepository())
    const response = service.toSessionResponse({
      accessToken: 'access',
      refreshToken: 'refresh',
      expiresAt: 123,
      user: { id: '1', email: 'a@b.c', emailConfirmed: true },
    })

    expect(response.user?.email).toBe('a@b.c')
    expect(response.expiresAt).toBe(123)
  })

  it('resolves valid access token without refresh', async () => {
    const token = createFutureJwt()
    const repository = createRepository({
      getUser: vi.fn().mockResolvedValue({ id: '1', email: 'a@b.c', emailConfirmed: true }),
    })
    const service = new AuthorizationService(repository)

    const session = await service.resolveSession(token, 'refresh')

    expect(session?.accessToken).toBe(token)
    expect(repository.getUser).toHaveBeenCalledWith(token)
    expect(repository.refreshSession).not.toHaveBeenCalled()
  })

  it('refreshes expired access token', async () => {
    const expiredPayload = Buffer.from(JSON.stringify({ exp: 1 })).toString('base64url')
    const expiredToken = `header.${expiredPayload}.signature`
    const repository = createRepository({
      refreshSession: vi.fn().mockResolvedValue({
        accessToken: 'new-access',
        refreshToken: 'new-refresh',
        expiresAt: 999,
        user: { id: '1', email: 'a@b.c', emailConfirmed: true },
      }),
    })
    const service = new AuthorizationService(repository)

    const session = await service.resolveSession(expiredToken, 'refresh')

    expect(session?.accessToken).toBe('new-access')
    expect(repository.refreshSession).toHaveBeenCalledWith('refresh')
  })

  it('throws when authentication is required but session is missing', async () => {
    const service = new AuthorizationService(createRepository())

    await expect(service.requireAuthenticated(undefined, undefined)).rejects.toBeInstanceOf(
      AuthError,
    )
  })

  it('deduplicates concurrent refresh requests for the same token', async () => {
    let resolveRefresh: ((value: AuthSession) => void) | undefined
    const refreshSession = vi.fn(
      () =>
        new Promise<AuthSession>((resolve) => {
          resolveRefresh = resolve
        }),
    )
    const repository = createRepository({ refreshSession })
    const service = new AuthorizationService(repository)

    const expiredPayload = Buffer.from(JSON.stringify({ exp: 1 })).toString('base64url')
    const expiredToken = `header.${expiredPayload}.signature`

    const first = service.resolveSession(expiredToken, 'shared-refresh')
    const second = service.resolveSession(expiredToken, 'shared-refresh')

    expect(refreshSession).toHaveBeenCalledTimes(1)

    resolveRefresh?.({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
      expiresAt: 999,
      user: { id: '1', email: 'a@b.c', emailConfirmed: true },
    })

    const [firstSession, secondSession] = await Promise.all([first, second])
    expect(firstSession?.accessToken).toBe('new-access')
    expect(secondSession?.accessToken).toBe('new-access')
  })
})
