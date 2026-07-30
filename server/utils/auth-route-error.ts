import type { H3Event } from 'h3'
import { AuthError } from '~/lib/auth/auth.errors'
import { ApiError, mapAuthErrorToApiError, sendApiError } from './api-error'
import { isSupabaseAuthConfigured } from './auth-services'

export function handleAuthRouteError(event: H3Event, error: unknown): never {
  if (error instanceof AuthError) {
    const apiError = mapAuthErrorToApiError(error)
    sendApiError(event, apiError)
    throw createError({ statusCode: apiError.statusCode, data: apiError.toJSON() })
  }

  if (error instanceof ApiError) {
    sendApiError(event, error)
    throw createError({ statusCode: error.statusCode, data: error.toJSON() })
  }

  throw error
}

export function assertSupabaseAuthConfigured(event: H3Event): void {
  if (isSupabaseAuthConfigured()) {
    return
  }

  const error = new ApiError(
    503,
    'AUTH_CONFIGURATION_ERROR',
    'Authenticatie is niet geconfigureerd.',
    'provider',
  )
  sendApiError(event, error)
  throw createError({ statusCode: error.statusCode, data: error.toJSON() })
}
