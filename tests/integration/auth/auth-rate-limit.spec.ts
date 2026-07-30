import { describe, expect, it, beforeEach } from 'vitest'
import {
  checkAuthRateLimit,
  normalizeRateLimitIdentifier,
  resetAuthRateLimitsForTests,
} from '../../../server/utils/auth-rate-limit'

describe('auth-rate-limit', () => {
  beforeEach(() => {
    resetAuthRateLimitsForTests()
  })

  it('normalizes account identifiers', () => {
    expect(normalizeRateLimitIdentifier(' Demo@Example.com ')).toBe('demo@example.com')
    expect(normalizeRateLimitIdentifier('   ')).toBeNull()
  })

  it('allows requests under login limits', () => {
    const result = checkAuthRateLimit('login', '127.0.0.1', 'user@example.com')
    expect(result.allowed).toBe(true)
  })

  it('rejects login requests over account limit with retry-after', () => {
    for (let index = 0; index < 5; index += 1) {
      checkAuthRateLimit('login', `127.0.0.${index}`, 'user@example.com')
    }

    const blocked = checkAuthRateLimit('login', '127.0.0.99', 'user@example.com')
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0)
  })
})
