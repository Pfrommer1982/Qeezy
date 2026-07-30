import type { RateLimitResult, RateLimitStore } from './types'

interface WindowEntry {
  count: number
  resetAt: number
}

export class MemoryRateLimitStore implements RateLimitStore {
  private readonly entries = new Map<string, WindowEntry>()

  consume(key: string, limit: number, windowMs: number): RateLimitResult {
    const now = Date.now()
    const entry = this.entries.get(key)

    if (!entry || now >= entry.resetAt) {
      this.entries.set(key, { count: 1, resetAt: now + windowMs })
      return { allowed: true, retryAfterSeconds: 0, remaining: limit - 1 }
    }

    if (entry.count >= limit) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
        remaining: 0,
      }
    }

    entry.count += 1
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, limit - entry.count),
    }
  }

  reset(): void {
    this.entries.clear()
  }
}
