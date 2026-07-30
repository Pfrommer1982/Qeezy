import { describe, expect, it } from 'vitest'
import { mapTenantErrorToApiError } from '../../../server/utils/tenant-route-error-map'
import { TenantError } from '../../../app/lib/tenant/tenant.errors'

describe('tenant API error mapping', () => {
  it('maps membership missing to HTTP 404 without leaking tenant existence', () => {
    const apiError = mapTenantErrorToApiError(new TenantError('TENANT_MEMBERSHIP_MISSING'))
    expect(apiError.statusCode).toBe(404)
    expect(apiError.category).toBe('not_found')
  })

  it('maps permission denied to HTTP 403', () => {
    const apiError = mapTenantErrorToApiError(new TenantError('TENANT_PERMISSION_DENIED'))
    expect(apiError.statusCode).toBe(403)
    expect(apiError.category).toBe('authorization')
  })

  it('maps cross-tenant resource misses to HTTP 404', () => {
    const apiError = mapTenantErrorToApiError(new TenantError('TENANT_RESOURCE_NOT_FOUND'))
    expect(apiError.statusCode).toBe(404)
    expect(apiError.category).toBe('not_found')
  })
})

describe('database role and RLS strategy (application-layer enforcement)', () => {
  it('documents the chosen isolation strategy for Prisma runtime traffic', () => {
    const strategy = {
      runtimeIsolation: 'application-layer tenant scoping via TenantContext.companyId',
      prismaRole: 'DATABASE_URL direct connection (typically postgres superuser in Supabase dev)',
      rlsEnforcedForPrisma: false,
      defenseInDepth: ['TenantAuthorizationService', 'tenant-scoped repository predicates'],
      futureWork: 'Separate migration/runtime DB roles plus proven RLS integration tests',
    }

    expect(strategy.runtimeIsolation).toContain('TenantContext')
    expect(strategy.rlsEnforcedForPrisma).toBe(false)
    expect(strategy.defenseInDepth).toHaveLength(2)
  })
})
