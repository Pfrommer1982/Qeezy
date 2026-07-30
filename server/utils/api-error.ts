export type ApiErrorCategory =
  | 'validation'
  | 'authorization'
  | 'authentication'
  | 'not_found'
  | 'conflict'
  | 'provider'

export interface ApiErrorBody {
  error: {
    code: string
    message: string
    category: ApiErrorCategory
  }
}

export class ApiError extends Error {
  readonly statusCode: number
  readonly code: string
  readonly category: ApiErrorCategory

  constructor(statusCode: number, code: string, message: string, category: ApiErrorCategory) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.code = code
    this.category = category
  }

  toJSON(): ApiErrorBody {
    return {
      error: {
        code: this.code,
        message: this.message,
        category: this.category,
      },
    }
  }
}

export function mapAuthErrorToApiError(error: {
  code: string
  message: string
}): ApiError {
  const statusByCode: Record<string, number> = {
    AUTH_INVALID_CREDENTIALS: 401,
    AUTH_EMAIL_NOT_CONFIRMED: 401,
    AUTH_USER_ALREADY_EXISTS: 409,
    AUTH_WEAK_PASSWORD: 400,
    AUTH_RATE_LIMITED: 429,
    AUTH_SESSION_EXPIRED: 401,
    AUTH_NOT_AUTHENTICATED: 401,
    AUTH_RECOVERY_INVALID: 401,
    AUTH_PROVIDER_ERROR: 503,
    AUTH_CONFIGURATION_ERROR: 503,
  }

  const categoryByCode: Record<string, ApiErrorCategory> = {
    AUTH_INVALID_CREDENTIALS: 'authentication',
    AUTH_EMAIL_NOT_CONFIRMED: 'authentication',
    AUTH_USER_ALREADY_EXISTS: 'conflict',
    AUTH_WEAK_PASSWORD: 'validation',
    AUTH_RATE_LIMITED: 'authentication',
    AUTH_SESSION_EXPIRED: 'authentication',
    AUTH_NOT_AUTHENTICATED: 'authentication',
    AUTH_RECOVERY_INVALID: 'authentication',
    AUTH_PROVIDER_ERROR: 'provider',
    AUTH_CONFIGURATION_ERROR: 'provider',
  }

  return new ApiError(
    statusByCode[error.code] ?? 500,
    error.code,
    error.message,
    categoryByCode[error.code] ?? 'provider',
  )
}

export function sendApiError(event: Parameters<typeof setResponseStatus>[0], error: ApiError): void {
  setResponseStatus(event, error.statusCode)
}
