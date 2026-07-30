import type { SupabaseClient, User } from '@supabase/supabase-js'
import type { AuthPort } from './auth.port'
import { AuthError, mapSupabaseAuthError } from './auth.errors'
import type {
  AuthCredentials,
  AuthSession,
  AuthUser,
  ResetPasswordInput,
  SignUpInput,
} from '~/types/auth'

function mapUser(user: User): AuthUser {
  return {
    id: user.id,
    email: user.email ?? '',
    emailConfirmed: Boolean(user.email_confirmed_at),
  }
}

function mapSession(
  accessToken: string,
  refreshToken: string,
  expiresAt: number | undefined,
  user: User,
): AuthSession {
  return {
    accessToken,
    refreshToken,
    expiresAt: expiresAt ?? Math.floor(Date.now() / 1000) + 3600,
    user: mapUser(user),
  }
}

function requireSessionData(
  accessToken: string | null | undefined,
  refreshToken: string | null | undefined,
  user: User | null,
): { accessToken: string; refreshToken: string; user: User } {
  if (!accessToken || !refreshToken || !user) {
    throw new AuthError('AUTH_PROVIDER_ERROR')
  }
  return { accessToken, refreshToken, user }
}

export class SupabaseAuthAdapter implements AuthPort {
  private readonly client: SupabaseClient

  constructor(client: SupabaseClient) {
    this.client = client
  }

  async signUp(input: SignUpInput): Promise<AuthSession> {
    const { data, error } = await this.client.auth.signUp({
      email: input.email,
      password: input.password,
      options: input.name ? { data: { name: input.name } } : undefined,
    })

    if (error) {
      throw mapSupabaseAuthError(error)
    }

    if (!data.session) {
      if (data.user && !data.user.email_confirmed_at) {
        throw new AuthError('AUTH_EMAIL_NOT_CONFIRMED')
      }
      throw new AuthError('AUTH_EMAIL_NOT_CONFIRMED')
    }

    const sessionData = requireSessionData(
      data.session?.access_token,
      data.session?.refresh_token,
      data.user,
    )

    return mapSession(
      sessionData.accessToken,
      sessionData.refreshToken,
      data.session?.expires_at,
      sessionData.user,
    )
  }

  async signIn(credentials: AuthCredentials): Promise<AuthSession> {
    const { data, error } = await this.client.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    })

    if (error) {
      throw mapSupabaseAuthError(error)
    }

    const sessionData = requireSessionData(
      data.session?.access_token,
      data.session?.refresh_token,
      data.user,
    )

    return mapSession(
      sessionData.accessToken,
      sessionData.refreshToken,
      data.session?.expires_at,
      sessionData.user,
    )
  }

  async signOut(tokens?: { accessToken: string; refreshToken: string }): Promise<void> {
    if (!tokens) {
      return
    }

    const { error: sessionError } = await this.client.auth.setSession({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    })

    if (sessionError) {
      return
    }

    await this.client.auth.signOut({ scope: 'global' })
  }

  async getUser(accessToken: string): Promise<AuthUser | null> {
    const { data, error } = await this.client.auth.getUser(accessToken)

    if (error || !data.user) {
      return null
    }

    return mapUser(data.user)
  }

  async validateRecoveryTokens(accessToken: string, refreshToken: string): Promise<void> {
    const { error: sessionError } = await this.client.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    })

    if (sessionError) {
      throw new AuthError('AUTH_RECOVERY_INVALID')
    }

    const { data, error } = await this.client.auth.getUser()
    if (error || !data.user) {
      throw new AuthError('AUTH_RECOVERY_INVALID')
    }
  }

  async refreshSession(refreshToken: string): Promise<AuthSession> {
    const { data, error } = await this.client.auth.refreshSession({ refresh_token: refreshToken })

    if (error) {
      throw mapSupabaseAuthError(error)
    }

    const sessionData = requireSessionData(
      data.session?.access_token,
      data.session?.refresh_token,
      data.user,
    )

    return mapSession(
      sessionData.accessToken,
      sessionData.refreshToken,
      data.session?.expires_at,
      sessionData.user,
    )
  }

  async resetPasswordForEmail(email: string, redirectTo: string): Promise<void> {
    const { error } = await this.client.auth.resetPasswordForEmail(email, { redirectTo })

    if (error) {
      throw mapSupabaseAuthError(error)
    }
  }

  async updatePassword(input: ResetPasswordInput): Promise<void> {
    const { error: sessionError } = await this.client.auth.setSession({
      access_token: input.accessToken,
      refresh_token: input.refreshToken,
    })

    if (sessionError) {
      throw mapSupabaseAuthError(sessionError)
    }

    const { error } = await this.client.auth.updateUser({ password: input.password })

    if (error) {
      throw mapSupabaseAuthError(error)
    }
  }

  async getGoogleSignInUrl(redirectTo: string): Promise<string> {
    const { data, error } = await this.client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        skipBrowserRedirect: true,
      },
    })

    if (error) {
      throw mapSupabaseAuthError(error)
    }

    if (!data.url) {
      throw new AuthError('AUTH_PROVIDER_ERROR')
    }

    return data.url
  }

  async exchangeOAuthCode(code: string): Promise<AuthSession> {
    const { data, error } = await this.client.auth.exchangeCodeForSession(code)

    if (error) {
      throw mapSupabaseAuthError(error)
    }

    const sessionData = requireSessionData(
      data.session?.access_token,
      data.session?.refresh_token,
      data.user,
    )

    return mapSession(
      sessionData.accessToken,
      sessionData.refreshToken,
      data.session?.expires_at,
      sessionData.user,
    )
  }
}
