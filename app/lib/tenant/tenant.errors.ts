export type TenantErrorCode =
  | 'TENANT_CONTEXT_INVALID'
  | 'TENANT_MEMBERSHIP_MISSING'
  | 'TENANT_AMBIGUOUS_MEMBERSHIP'
  | 'TENANT_ROLE_UNSUPPORTED'
  | 'TENANT_PERMISSION_DENIED'
  | 'TENANT_RESOURCE_NOT_FOUND'

const TENANT_ERROR_MESSAGES: Record<TenantErrorCode, string> = {
  TENANT_CONTEXT_INVALID: 'Tenant context is invalid.',
  TENANT_MEMBERSHIP_MISSING: 'No company membership found for this user.',
  TENANT_AMBIGUOUS_MEMBERSHIP: 'Multiple company memberships require an active company selection.',
  TENANT_ROLE_UNSUPPORTED: 'Membership role is not supported.',
  TENANT_PERMISSION_DENIED: 'You do not have permission to perform this action.',
  TENANT_RESOURCE_NOT_FOUND: 'Resource not found.',
}

export class TenantError extends Error {
  readonly code: TenantErrorCode

  constructor(code: TenantErrorCode, message?: string) {
    super(message ?? TENANT_ERROR_MESSAGES[code])
    this.name = 'TenantError'
    this.code = code
  }
}
