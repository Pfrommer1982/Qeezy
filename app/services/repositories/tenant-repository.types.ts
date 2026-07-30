import type { TenantContext } from '~/types/tenant'

/**
 * Marker type for repository methods that require a trusted tenant context.
 * Every tenant-owned read/write must include companyId from this context.
 */
export type TenantScopedOperation = TenantContext

export function assertTenantCompanyId(tenant: TenantContext, companyId: string): void {
  if (tenant.companyId !== companyId) {
    throw new Error('Tenant company mismatch')
  }
}
