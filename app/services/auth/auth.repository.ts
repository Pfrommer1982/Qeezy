import type { AuthPort } from '~/lib/auth/auth.port'
import type {
  AuthCredentials,
  AuthSession,
  AuthUser,
  ResetPasswordInput,
  SignUpInput,
} from '~/types/auth'

export class AuthRepository {
  private readonly authPort: AuthPort

  constructor(authPort: AuthPort) {
    this.authPort = authPort
  }

  signUp(input: SignUpInput): Promise<AuthSession> {
    return this.authPort.signUp(input)
  }

  signIn(credentials: AuthCredentials): Promise<AuthSession> {
    return this.authPort.signIn(credentials)
  }

  signOut(tokens?: { accessToken: string; refreshToken: string }): Promise<void> {
    return this.authPort.signOut(tokens)
  }

  getUser(accessToken: string): Promise<AuthUser | null> {
    return this.authPort.getUser(accessToken)
  }

  validateRecoveryTokens(accessToken: string, refreshToken: string): Promise<void> {
    return this.authPort.validateRecoveryTokens(accessToken, refreshToken)
  }

  refreshSession(refreshToken: string): Promise<AuthSession> {
    return this.authPort.refreshSession(refreshToken)
  }

  resetPasswordForEmail(email: string, redirectTo: string): Promise<void> {
    return this.authPort.resetPasswordForEmail(email, redirectTo)
  }

  updatePassword(input: ResetPasswordInput): Promise<void> {
    return this.authPort.updatePassword(input)
  }

  getGoogleSignInUrl(redirectTo: string): Promise<string> {
    return this.authPort.getGoogleSignInUrl(redirectTo)
  }

  exchangeOAuthCode(code: string): Promise<AuthSession> {
    return this.authPort.exchangeOAuthCode(code)
  }
}
