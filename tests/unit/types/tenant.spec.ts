import { describe, expect, it } from 'vitest'
import { TenantError } from '../../../app/lib/tenant/tenant.errors'
import { createTenantContext } from '../../../app/types/tenant'

describe('TenantContext', () => {
  it('creates an immutable trusted tenant context', () => {
    const tenant = createTenantContext({
      authUserId: 'auth-1',
      userId: 'user-1',
      companyId: 'company-1',
      membershipId: 'membership-1',
      role: 'OWNER',
    })

    expect(Object.isFrozen(tenant)).toBe(true)
    expect(tenant.companyId).toBe('company-1')
  })

  it('rejects missing identifiers', () => {
    expect(() =>
      createTenantContext({
        authUserId: '',
        userId: 'user-1',
        companyId: 'company-1',
        membershipId: 'membership-1',
        role: 'OWNER',
      }),
    ).toThrow(TenantError)
  })

  it('rejects unsupported roles', () => {
    expect(() =>
      createTenantContext({
        authUserId: 'auth-1',
        userId: 'user-1',
        companyId: 'company-1',
        membershipId: 'membership-1',
        role: 'GUEST',
      }),
    ).toThrow(TenantError)
  })
})
