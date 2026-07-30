export type AuthErrorCode =
  | 'AUTH_INVALID_CREDENTIALS'
  | 'AUTH_EMAIL_NOT_CONFIRMED'
  | 'AUTH_USER_ALREADY_EXISTS'
  | 'AUTH_WEAK_PASSWORD'
  | 'AUTH_RATE_LIMITED'
  | 'AUTH_SESSION_EXPIRED'
  | 'AUTH_NOT_AUTHENTICATED'
  | 'AUTH_RECOVERY_INVALID'
  | 'AUTH_PROVIDER_ERROR'
  | 'AUTH_CONFIGURATION_ERROR'

const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  AUTH_INVALID_CREDENTIALS: 'Ongeldige inloggegevens.',
  AUTH_EMAIL_NOT_CONFIRMED: 'Bevestig eerst je e-mailadres via de link in je inbox.',
  AUTH_USER_ALREADY_EXISTS: 'Dit e-mailadres is al geregistreerd.',
  AUTH_WEAK_PASSWORD: 'Wachtwoord voldoet niet aan de vereisten (minimaal 8 tekens).',
  AUTH_RATE_LIMITED: 'Te veel pogingen. Probeer het later opnieuw.',
  AUTH_SESSION_EXPIRED: 'Je sessie is verlopen. Log opnieuw in.',
  AUTH_NOT_AUTHENTICATED: 'Je bent niet ingelogd.',
  AUTH_RECOVERY_INVALID: 'Deze herstellink is ongeldig of verlopen. Vraag een nieuwe link aan.',
  AUTH_PROVIDER_ERROR: 'Inloggen is tijdelijk niet beschikbaar. Probeer het later opnieuw.',
  AUTH_CONFIGURATION_ERROR: 'Authenticatie is niet geconfigureerd.',
}

export class AuthError extends Error {
  readonly code: AuthErrorCode

  constructor(code: AuthErrorCode, message?: string) {
    super(message ?? AUTH_ERROR_MESSAGES[code])
    this.name = 'AuthError'
    this.code = code
  }
}

export function mapSupabaseAuthError(error: { message?: string; status?: number }): AuthError {
  const message = error.message?.toLowerCase() ?? ''

  if (message.includes('invalid login credentials')) {
    return new AuthError('AUTH_INVALID_CREDENTIALS')
  }
  if (message.includes('email not confirmed')) {
    return new AuthError('AUTH_EMAIL_NOT_CONFIRMED')
  }
  if (message.includes('user already registered')) {
    return new AuthError('AUTH_USER_ALREADY_EXISTS')
  }
  if (message.includes('password') && message.includes('weak')) {
    return new AuthError('AUTH_WEAK_PASSWORD')
  }
  if (error.status === 429 || message.includes('rate limit')) {
    return new AuthError('AUTH_RATE_LIMITED')
  }
  if (message.includes('refresh token') || (message.includes('session') && !message.includes('code verifier'))) {
    return new AuthError('AUTH_SESSION_EXPIRED')
  }
  if (message.includes('code verifier') || message.includes('flow state')) {
    return new AuthError('AUTH_PROVIDER_ERROR', 'OAuth-sessie verlopen. Probeer opnieuw in te loggen.')
  }
  if (message.includes('redirect_uri') || message.includes('redirect url')) {
    return new AuthError(
      'AUTH_PROVIDER_ERROR',
      'Redirect URL niet toegestaan in Supabase. Voeg /api/auth/callback toe.',
    )
  }

  return new AuthError('AUTH_PROVIDER_ERROR', error.message)
}

export function getAuthErrorMessage(code: AuthErrorCode): string {
  return AUTH_ERROR_MESSAGES[code]
}
