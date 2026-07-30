import { AuthError } from '~/lib/auth/auth.errors'
import type { AuthorizationService } from '~/services/auth/authorization.service'
import type {
  AuthCredentials,
  AuthSession,
  ResetPasswordInput,
  SessionResponse,
  SignUpInput,
} from '~/types/auth'
import type { SessionCookies } from './session'

export async function handleSignUp(
  authService: AuthorizationService,
  input: SignUpInput,
): Promise<AuthSession> {
  return authService.signUp(input)
}

export async function handleSignIn(
  authService: AuthorizationService,
  credentials: AuthCredentials,
): Promise<AuthSession> {
  return authService.signIn(credentials)
}

export async function handleSignOut(
  authService: AuthorizationService,
  cookies: SessionCookies,
): Promise<void> {
  const tokens =
    cookies.accessToken && cookies.refreshToken
      ? { accessToken: cookies.accessToken, refreshToken: cookies.refreshToken }
      : undefined

  await authService.signOut(tokens)
}

export async function handleResolveSession(
  authService: AuthorizationService,
  cookies: SessionCookies,
): Promise<{ session: AuthSession | null; refreshed: boolean }> {
  const previousAccessToken = cookies.accessToken
  const session = await authService.resolveSession(cookies.accessToken, cookies.refreshToken)

  return {
    session,
    refreshed: Boolean(session && session.accessToken !== previousAccessToken),
  }
}

export async function handleRefreshSession(
  authService: AuthorizationService,
  cookies: SessionCookies,
): Promise<AuthSession> {
  if (!cookies.refreshToken) {
    throw new AuthError('AUTH_NOT_AUTHENTICATED')
  }

  return authService.requireAuthenticated(cookies.accessToken, cookies.refreshToken)
}

export function handleSessionResponse(
  authService: AuthorizationService,
  session: AuthSession | null,
): SessionResponse {
  return authService.toSessionResponse(session)
}

export async function handleForgotPassword(
  authService: AuthorizationService,
  email: string,
  redirectTo: string,
): Promise<void> {
  await authService.resetPasswordForEmail(email, redirectTo)
}

export async function handleResetPassword(
  authService: AuthorizationService,
  input: ResetPasswordInput,
): Promise<void> {
  await authService.updatePassword(input)
}

export async function handleRecoveryInit(
  authService: AuthorizationService,
  accessToken: string,
  refreshToken: string,
): Promise<void> {
  await authService.validateRecoveryTokens(accessToken, refreshToken)
}

export function validateNewPassword(body: unknown): string {
  if (!body || typeof body !== 'object') {
    throw new AuthError('AUTH_WEAK_PASSWORD')
  }

  const password = (body as Record<string, unknown>).password
  if (typeof password !== 'string' || password.length < 8) {
    throw new AuthError('AUTH_WEAK_PASSWORD')
  }

  return password
}

export function validateRecoveryExchange(body: unknown): { accessToken: string; refreshToken: string } {
  if (!body || typeof body !== 'object') {
    throw new AuthError('AUTH_RECOVERY_INVALID')
  }

  const record = body as Record<string, unknown>
  const accessToken = record.accessToken
  const refreshToken = record.refreshToken

  if (typeof accessToken !== 'string' || typeof refreshToken !== 'string' || !accessToken || !refreshToken) {
    throw new AuthError('AUTH_RECOVERY_INVALID')
  }

  return { accessToken, refreshToken }
}

export function validateCredentials(body: unknown): AuthCredentials {
  if (!body || typeof body !== 'object') {
    throw new AuthError('AUTH_INVALID_CREDENTIALS')
  }

  const { email, password } = body as Record<string, unknown>

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new AuthError('AUTH_INVALID_CREDENTIALS')
  }

  return { email: email.trim().toLowerCase(), password }
}

export function validateSignUp(body: unknown): SignUpInput {
  const credentials = validateCredentials(body)
  const name =
    body && typeof body === 'object' && typeof (body as Record<string, unknown>).name === 'string'
      ? ((body as Record<string, unknown>).name as string).trim()
      : undefined

  return { ...credentials, name: name || undefined }
}

export async function handleGoogleSignIn(
  authService: AuthorizationService,
  callbackUrl: string,
): Promise<string> {
  return authService.getGoogleSignInUrl(callbackUrl)
}

export async function handleOAuthCallback(
  authService: AuthorizationService,
  code: string,
): Promise<AuthSession> {
  return authService.exchangeOAuthCode(code)
}

export function validateOAuthCode(query: Record<string, unknown>): string {
  const code = query.code
  if (typeof code !== 'string' || !code.trim()) {
    throw new AuthError('AUTH_PROVIDER_ERROR')
  }
  return code.trim()
}

export function validateEmail(body: unknown): string {
  if (!body || typeof body !== 'object') {
    throw new AuthError('AUTH_INVALID_CREDENTIALS')
  }

  const email = (body as Record<string, unknown>).email
  if (typeof email !== 'string' || !email.trim()) {
    throw new AuthError('AUTH_INVALID_CREDENTIALS')
  }

  return email.trim().toLowerCase()
}
