import type { H3Event } from 'h3'
import { setResponseHeader } from 'h3'
import { AuthError } from '~/lib/auth/auth.errors'
import {
  getClientIp,
  MemoryRateLimitStore,
  RateLimiter,
  type RateLimitPolicy,
} from '../lib/rate-limit'
import { mapAuthErrorToApiError, sendApiError } from './api-error'

export type AuthRateLimitScope =
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'reset-password'
  | 'recovery-init'
  | 'oauth-init'

const AUTH_RATE_LIMIT_POLICIES: Record<
  AuthRateLimitScope,
  { ip: RateLimitPolicy; account?: RateLimitPolicy }
> = {
  login: {
    ip: { limit: 10, windowMs: 15 * 60 * 1000 },
    account: { limit: 5, windowMs: 15 * 60 * 1000 },
  },
  signup: {
    ip: { limit: 5, windowMs: 60 * 60 * 1000 },
  },
  'forgot-password': {
    ip: { limit: 3, windowMs: 60 * 60 * 1000 },
    account: { limit: 3, windowMs: 60 * 60 * 1000 },
  },
  'reset-password': {
    ip: { limit: 5, windowMs: 60 * 60 * 1000 },
  },
  'recovery-init': {
    ip: { limit: 5, windowMs: 60 * 60 * 1000 },
  },
  'oauth-init': {
    ip: { limit: 20, windowMs: 60 * 60 * 1000 },
  },
}

const sharedStore = new MemoryRateLimitStore()
const sharedLimiter = new RateLimiter(sharedStore)

export function normalizeRateLimitIdentifier(value: string | undefined): string | null {
  if (!value) {
    return null
  }

  const normalized = value.trim().toLowerCase()
  return normalized || null
}

function buildRateLimitKey(scope: AuthRateLimitScope, dimension: 'ip' | 'account', value: string): string {
  return `${scope}:${dimension}:${value}`
}

export function checkAuthRateLimit(
  scope: AuthRateLimitScope,
  ip: string,
  accountIdentifier?: string | null,
): { allowed: boolean; retryAfterSeconds: number } {
  const policies = AUTH_RATE_LIMIT_POLICIES[scope]
  const checks = [{ key: buildRateLimitKey(scope, 'ip', ip), policy: policies.ip }]

  const normalizedAccount = normalizeRateLimitIdentifier(accountIdentifier ?? undefined)
  if (policies.account && normalizedAccount) {
    checks.push({
      key: buildRateLimitKey(scope, 'account', normalizedAccount),
      policy: policies.account,
    })
  }

  const result = sharedLimiter.checkAll(checks)
  return { allowed: result.allowed, retryAfterSeconds: result.retryAfterSeconds }
}

function isTrustProxyEnabled(): boolean {
  return process.env.TRUST_PROXY === 'true'
}

export function enforceAuthRateLimit(
  event: H3Event,
  scope: AuthRateLimitScope,
  accountIdentifier?: string | null,
): void {
  const ip = getClientIp(event, isTrustProxyEnabled())
  const result = checkAuthRateLimit(scope, ip, accountIdentifier)

  if (!result.allowed) {
    setResponseHeader(event, 'Retry-After', String(result.retryAfterSeconds))
    const apiError = mapAuthErrorToApiError(new AuthError('AUTH_RATE_LIMITED'))
    sendApiError(event, apiError)
    throw createError({ statusCode: apiError.statusCode, data: apiError.toJSON() })
  }
}

export function resetAuthRateLimitsForTests(): void {
  sharedStore.reset()
}

export function getAuthRateLimitPolicies(): typeof AUTH_RATE_LIMIT_POLICIES {
  return AUTH_RATE_LIMIT_POLICIES
}
