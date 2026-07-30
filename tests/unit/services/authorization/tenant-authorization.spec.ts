import { describe, expect, it, vi } from 'vitest'
import { TenantError } from '../../../../app/lib/tenant/tenant.errors'
import { TenantAuthorizationService } from '../../../../app/services/authorization/tenant-authorization.service'
import { AuditService } from '../../../../app/services/audit/audit.service'
import { AUTHORIZATION_DENIED_EVENT, EventBus } from '../../../../app/services/events/event-bus'
import { ALL_PERMISSIONS } from '../../../../app/types/permissions'
import { createTenantContext } from '../../../../app/types/tenant'
import { MEMBERSHIP_ROLES } from '../../../../app/constants/roles'

function tenantForRole(role: (typeof MEMBERSHIP_ROLES)[number]) {
  return createTenantContext({
    authUserId: 'auth-1',
    userId: 'user-1',
    companyId: 'company-1',
    membershipId: 'membership-1',
    role,
  })
}

describe('TenantAuthorizationService permission matrix', () => {
  const eventBus = new EventBus()
  const auditService = new AuditService()
  const service = new TenantAuthorizationService(eventBus, auditService)

  it('denies all permissions when tenant context is missing', () => {
    for (const permission of ALL_PERMISSIONS) {
      expect(service.check(null, permission)).toBe(false)
      expect(service.check(undefined, permission)).toBe(false)
    }
  })

  it('allows OWNER full company and tenant data permissions', () => {
    const tenant = tenantForRole('OWNER')
    for (const permission of ALL_PERMISSIONS) {
      expect(service.check(tenant, permission)).toBe(true)
    }
  })

  it('allows ADMIN company and tenant data permissions', () => {
    const tenant = tenantForRole('ADMIN')
    expect(service.check(tenant, 'company:read')).toBe(true)
    expect(service.check(tenant, 'company:update')).toBe(true)
    expect(service.check(tenant, 'tenant:data:delete')).toBe(true)
  })

  it('restricts FIELD to read-only permissions', () => {
    const tenant = tenantForRole('FIELD')
    expect(service.check(tenant, 'company:read')).toBe(true)
    expect(service.check(tenant, 'tenant:data:read')).toBe(true)
    expect(service.check(tenant, 'company:update')).toBe(false)
    expect(service.check(tenant, 'tenant:data:create')).toBe(false)
    expect(service.check(tenant, 'tenant:data:update')).toBe(false)
    expect(service.check(tenant, 'tenant:data:delete')).toBe(false)
  })

  it('allows ESTIMATOR customer read/create/update but not archive', () => {
    const tenant = tenantForRole('ESTIMATOR')
    expect(service.check(tenant, 'customer:read')).toBe(true)
    expect(service.check(tenant, 'customer:create')).toBe(true)
    expect(service.check(tenant, 'customer:update')).toBe(true)
    expect(service.check(tenant, 'customer:archive')).toBe(false)
    expect(service.check(tenant, 'customer:restore')).toBe(false)
  })

  it('restricts FIELD to customer read only', () => {
    const tenant = tenantForRole('FIELD')
    expect(service.check(tenant, 'customer:read')).toBe(true)
    expect(service.check(tenant, 'customer:create')).toBe(false)
    expect(service.check(tenant, 'customer:update')).toBe(false)
  })

  it('allows ESTIMATOR project read/create/update/change_status but not archive', () => {
    const tenant = tenantForRole('ESTIMATOR')
    expect(service.check(tenant, 'project:read')).toBe(true)
    expect(service.check(tenant, 'project:create')).toBe(true)
    expect(service.check(tenant, 'project:update')).toBe(true)
    expect(service.check(tenant, 'project:change_status')).toBe(true)
    expect(service.check(tenant, 'project:archive')).toBe(false)
    expect(service.check(tenant, 'project:restore')).toBe(false)
  })

  it('restricts FIELD to project read only', () => {
    const tenant = tenantForRole('FIELD')
    expect(service.check(tenant, 'project:read')).toBe(true)
    expect(service.check(tenant, 'project:create')).toBe(false)
    expect(service.check(tenant, 'project:update')).toBe(false)
    expect(service.check(tenant, 'project:change_status')).toBe(false)
  })

  it('fails closed for unsupported tenant roles at authorization time', () => {
    const malformedTenant = {
      authUserId: 'auth-1',
      userId: 'user-1',
      companyId: 'company-1',
      membershipId: 'membership-1',
      role: 'GUEST',
    } as unknown as ReturnType<typeof tenantForRole>

    expect(service.check(malformedTenant, 'company:read')).toBe(false)
  })

  it('records authorization denied audit events', () => {
    const deniedEvents: unknown[] = []
    eventBus.on(AUTHORIZATION_DENIED_EVENT, (payload) => deniedEvents.push(payload))

    expect(() => service.require(tenantForRole('FIELD'), 'company:update')).toThrow(TenantError)
    expect(deniedEvents).toHaveLength(1)
    expect(auditService.listEntries().some((entry) => entry.event === AUTHORIZATION_DENIED_EVENT)).toBe(
      true,
    )
  })

  it('requireMembership throws when membership is missing', () => {
    expect(() => service.requireMembership(null)).toThrow(TenantError)
  })
})
