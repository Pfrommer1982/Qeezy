import { describe, expect, it } from 'vitest'
import { isPublicApiPath } from '../../../app/utils/auth-api'

describe('auth api paths', () => {
  it('treats health and auth routes as public', () => {
    expect(isPublicApiPath('/api/health')).toBe(true)
    expect(isPublicApiPath('/api/auth/login')).toBe(true)
    expect(isPublicApiPath('/api/auth/session')).toBe(true)
  })

  it('treats protected routes as non-public', () => {
    expect(isPublicApiPath('/api/companies/current')).toBe(false)
  })
})
