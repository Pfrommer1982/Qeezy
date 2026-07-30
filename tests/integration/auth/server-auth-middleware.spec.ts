import { describe, expect, it } from 'vitest'
import { isPublicApiPath } from '../../../app/utils/auth-api'

describe('server auth middleware assumptions', () => {
  it('treats auth endpoints as public API paths', () => {
    expect(isPublicApiPath('/api/auth/login')).toBe(true)
    expect(isPublicApiPath('/api/auth/recovery/init')).toBe(true)
    expect(isPublicApiPath('/api/auth/recovery/status')).toBe(true)
  })

  it('treats protected business APIs as non-public', () => {
    expect(isPublicApiPath('/api/customers')).toBe(false)
    expect(isPublicApiPath('/api/projects')).toBe(false)
  })
})
