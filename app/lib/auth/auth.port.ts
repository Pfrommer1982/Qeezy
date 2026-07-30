/* eslint-disable no-unused-vars -- AuthPort method signatures document parameter intent */
import type {
  AuthCredentials,
  AuthSession,
  AuthUser,
  ResetPasswordInput,
  SignUpInput,
} from '~/types/auth'

export type AuthPort = {
  signUp: (input: SignUpInput) => Promise<AuthSession>
  signIn: (credentials: AuthCredentials) => Promise<AuthSession>
  signOut: (tokens?: { accessToken: string; refreshToken: string }) => Promise<void>
  getUser: (accessToken: string) => Promise<AuthUser | null>
  validateRecoveryTokens: (accessToken: string, refreshToken: string) => Promise<void>
  refreshSession: (refreshToken: string) => Promise<AuthSession>
  resetPasswordForEmail: (email: string, redirectTo: string) => Promise<void>
  updatePassword: (input: ResetPasswordInput) => Promise<void>
  getGoogleSignInUrl: (redirectTo: string) => Promise<string>
  exchangeOAuthCode: (code: string) => Promise<AuthSession>
}
