import { AuthError } from '~/lib/auth/auth.errors'
import type { AuthRepository } from './auth.repository'
import type {
  AuthCredentials,
  AuthSession,
  AuthUser,
  ResetPasswordInput,
  SessionResponse,
  SignUpInput,
} from '~/types/auth'

const TOKEN_REFRESH_BUFFER_SECONDS = 60

const refreshInFlight = new Map<string, Promise<AuthSession>>()

export class AuthorizationService {
  private readonly authRepository: AuthRepository

  constructor(authRepository: AuthRepository) {
    this.authRepository = authRepository
  }

  signUp(input: SignUpInput): Promise<AuthSession> {
    return this.authRepository.signUp(input)
  }

  signIn(credentials: AuthCredentials): Promise<AuthSession> {
    return this.authRepository.signIn(credentials)
  }

  signOut(tokens?: { accessToken: string; refreshToken: string }): Promise<void> {
    return this.authRepository.signOut(tokens)
  }

  resetPasswordForEmail(email: string, redirectTo: string): Promise<void> {
    return this.authRepository.resetPasswordForEmail(email, redirectTo)
  }

  updatePassword(input: ResetPasswordInput): Promise<void> {
    return this.authRepository.updatePassword(input)
  }

  validateRecoveryTokens(accessToken: string, refreshToken: string): Promise<void> {
    return this.authRepository.validateRecoveryTokens(accessToken, refreshToken)
  }

  getGoogleSignInUrl(redirectTo: string): Promise<string> {
    return this.authRepository.getGoogleSignInUrl(redirectTo)
  }

  exchangeOAuthCode(code: string): Promise<AuthSession> {
    return this.authRepository.exchangeOAuthCode(code)
  }

  async resolveSession(
    accessToken: string | undefined,
    refreshToken: string | undefined,
  ): Promise<AuthSession | null> {
    if (!accessToken && !refreshToken) {
      return null
    }

    if (accessToken && !this.isAccessTokenExpired(accessToken)) {
      const user = await this.authRepository.getUser(accessToken)
      if (user && refreshToken) {
        return {
          accessToken,
          refreshToken,
          expiresAt: this.getExpiresAtFromToken(accessToken),
          user,
        }
      }
    }

    if (refreshToken) {
      return this.refreshSessionDeduped(refreshToken)
    }

    return null
  }

  private refreshSessionDeduped(refreshToken: string): Promise<AuthSession> {
    const inFlight = refreshInFlight.get(refreshToken)
    if (inFlight) {
      return inFlight
    }

    const promise = this.authRepository.refreshSession(refreshToken).finally(() => {
      refreshInFlight.delete(refreshToken)
    })

    refreshInFlight.set(refreshToken, promise)
    return promise
  }

  async requireAuthenticated(
    accessToken: string | undefined,
    refreshToken: string | undefined,
  ): Promise<AuthSession> {
    const session = await this.resolveSession(accessToken, refreshToken)

    if (!session) {
      throw new AuthError('AUTH_NOT_AUTHENTICATED')
    }

    return session
  }

  toSessionResponse(session: AuthSession | null): SessionResponse {
    if (!session) {
      return { user: null, expiresAt: null }
    }

    return {
      user: session.user,
      expiresAt: session.expiresAt,
    }
  }

  getCurrentUser(session: AuthSession | null): AuthUser | null {
    return session?.user ?? null
  }

  private isAccessTokenExpired(accessToken: string): boolean {
    const expiresAt = this.getExpiresAtFromToken(accessToken)
    const now = Math.floor(Date.now() / 1000)
    return expiresAt - TOKEN_REFRESH_BUFFER_SECONDS <= now
  }

  private getExpiresAtFromToken(accessToken: string): number {
    try {
      const payload = accessToken.split('.')[1]
      if (!payload) {
        return 0
      }
      const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
        exp?: number
      }
      return decoded.exp ?? 0
    } catch {
      return 0
    }
  }
}
