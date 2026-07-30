export interface RateLimitResult {
  allowed: boolean
  retryAfterSeconds: number
  remaining: number
}

export interface RateLimitStore {
  consume(key: string, limit: number, windowMs: number): RateLimitResult
}

export interface RateLimitPolicy {
  limit: number
  windowMs: number
}
