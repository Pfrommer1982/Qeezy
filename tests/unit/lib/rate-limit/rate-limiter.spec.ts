import { describe, expect, it } from 'vitest'
import { MemoryRateLimitStore, RateLimiter } from '../../../../server/lib/rate-limit'

describe('RateLimiter', () => {
  it('allows requests under the limit', () => {
    const limiter = new RateLimiter(new MemoryRateLimitStore())

    const first = limiter.check('key', { limit: 2, windowMs: 60_000 })
    const second = limiter.check('key', { limit: 2, windowMs: 60_000 })

    expect(first.allowed).toBe(true)
    expect(second.allowed).toBe(true)
  })

  it('rejects requests over the limit with retry-after', () => {
    const limiter = new RateLimiter(new MemoryRateLimitStore())

    limiter.check('key', { limit: 1, windowMs: 60_000 })
    const blocked = limiter.check('key', { limit: 1, windowMs: 60_000 })

    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0)
  })
})
