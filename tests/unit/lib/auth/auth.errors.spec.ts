import { describe, expect, it } from 'vitest'
import { AuthError, mapSupabaseAuthError } from '../../../../app/lib/auth/auth.errors'

describe('auth.errors', () => {
  it('maps invalid credentials to Dutch message', () => {
    const error = mapSupabaseAuthError({ message: 'Invalid login credentials' })
    expect(error).toBeInstanceOf(AuthError)
    expect(error.code).toBe('AUTH_INVALID_CREDENTIALS')
    expect(error.message).toBe('Ongeldige inloggegevens.')
  })

  it('maps user already registered', () => {
    const error = mapSupabaseAuthError({ message: 'User already registered' })
    expect(error.code).toBe('AUTH_USER_ALREADY_EXISTS')
  })

  it('maps rate limit errors', () => {
    const error = mapSupabaseAuthError({ message: 'rate limit exceeded', status: 429 })
    expect(error.code).toBe('AUTH_RATE_LIMITED')
  })
})
