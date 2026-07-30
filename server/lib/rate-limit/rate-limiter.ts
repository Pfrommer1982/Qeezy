import type { RateLimitPolicy, RateLimitResult, RateLimitStore } from './types'

export class RateLimiter {
  private readonly store: RateLimitStore

  constructor(store: RateLimitStore) {
    this.store = store
  }

  check(key: string, policy: RateLimitPolicy): RateLimitResult {
    return this.store.consume(key, policy.limit, policy.windowMs)
  }

  checkAll(keys: Array<{ key: string; policy: RateLimitPolicy }>): RateLimitResult {
    let strictest: RateLimitResult = { allowed: true, retryAfterSeconds: 0, remaining: Number.MAX_SAFE_INTEGER }

    for (const entry of keys) {
      const result = this.check(entry.key, entry.policy)
      if (!result.allowed) {
        return result
      }

      if (result.remaining < strictest.remaining) {
        strictest = result
      }
    }

    return strictest
  }
}
