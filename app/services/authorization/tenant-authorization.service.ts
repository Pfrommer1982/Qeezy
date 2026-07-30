import { isKnownMembershipRole } from '~/constants/roles'
import { TenantError } from '~/lib/tenant/tenant.errors'
import type { AuditService } from '~/services/audit/audit.service'
import { AUTHORIZATION_DENIED_EVENT, type EventBus } from '~/services/events/event-bus'
import type { Permission } from '~/types/permissions'
import type { TenantContext } from '~/types/tenant'
import { roleHasPermission } from './permissions'

export class TenantAuthorizationService {
  private readonly eventBus: EventBus | null
  private readonly auditService: AuditService | null

  constructor(eventBus?: EventBus, auditService?: AuditService) {
    this.eventBus = eventBus ?? null
    this.auditService = auditService ?? null
  }

  check(tenant: TenantContext | null | undefined, permission: Permission): boolean {
    if (!tenant) {
      return false
    }

    if (!isKnownMembershipRole(tenant.role)) {
      return false
    }

    return roleHasPermission(tenant.role, permission)
  }

  require(tenant: TenantContext | null | undefined, permission: Permission): void {
    if (!this.check(tenant, permission)) {
      this.recordAuthorizationDenied(tenant, permission)
      throw new TenantError('TENANT_PERMISSION_DENIED')
    }
  }

  requireMembership(tenant: TenantContext | null | undefined): TenantContext {
    if (!tenant) {
      throw new TenantError('TENANT_MEMBERSHIP_MISSING')
    }

    return tenant
  }

  private recordAuthorizationDenied(
    tenant: TenantContext | null | undefined,
    permission: Permission,
  ): void {
    const payload = {
      permission,
      userId: tenant?.userId ?? null,
      companyId: tenant?.companyId ?? null,
      role: tenant?.role ?? null,
    }

    this.eventBus?.emit(AUTHORIZATION_DENIED_EVENT, payload)
    this.auditService?.append(AUTHORIZATION_DENIED_EVENT, payload)
  }
}
