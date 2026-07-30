import { describe, expect, it } from 'vitest'
import { mapAuthErrorToApiError, ApiError } from '../../../server/utils/api-error'
import { AuthError } from '../../../app/lib/auth/auth.errors'

describe('api-error', () => {
  it('maps auth errors to api errors with Dutch messages', () => {
    const apiError = mapAuthErrorToApiError(new AuthError('AUTH_INVALID_CREDENTIALS'))

    expect(apiError).toBeInstanceOf(ApiError)
    expect(apiError.statusCode).toBe(401)
    expect(apiError.code).toBe('AUTH_INVALID_CREDENTIALS')
    expect(apiError.message).toBe('Ongeldige inloggegevens.')
    expect(apiError.category).toBe('authentication')
  })

  it('serializes to JSON envelope', () => {
    const apiError = new ApiError(403, 'AUTH_FORBIDDEN', 'Geen toegang.', 'authorization')

    expect(apiError.toJSON()).toEqual({
      error: {
        code: 'AUTH_FORBIDDEN',
        message: 'Geen toegang.',
        category: 'authorization',
      },
    })
  })
})
