import { describe, expect, it, vi } from 'vitest'
import { resolveHealthStatus } from '../../../server/utils/health'

describe('resolveHealthStatus', () => {
  it('returns unconfigured when DATABASE_URL is absent', async () => {
    const result = await resolveHealthStatus({
      isConfigured: false,
      ping: vi.fn(),
    })

    expect(result).toEqual({ status: 'ok', db: 'unconfigured' })
  })

  it('returns ok when database ping succeeds', async () => {
    const result = await resolveHealthStatus({
      isConfigured: true,
      ping: vi.fn().mockResolvedValue(true),
    })

    expect(result).toEqual({ status: 'ok', db: 'ok' })
  })

  it('returns error when database ping fails', async () => {
    const result = await resolveHealthStatus({
      isConfigured: true,
      ping: vi.fn().mockRejectedValue(new Error('connection refused')),
    })

    expect(result).toEqual({ status: 'ok', db: 'error' })
  })
})
