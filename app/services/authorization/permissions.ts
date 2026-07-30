import type { MembershipRole } from '~/types/company'
import type { Permission } from '~/types/permissions'

const OWNER_PERMISSIONS: Permission[] = [
  'company:read',
  'company:update',
  'tenant:data:read',
  'tenant:data:create',
  'tenant:data:update',
  'tenant:data:delete',
  'customer:read',
  'customer:create',
  'customer:update',
  'customer:archive',
  'customer:restore',
  'project:read',
  'project:create',
  'project:update',
  'project:change_status',
  'project:archive',
  'project:restore',
  'inspection:read',
  'inspection:create',
  'inspection:update',
  'inspection:mark_ready',
  'inspection:reopen',
  'inspection:archive',
  'inspection:restore',
  'inspection_attachment:read',
  'inspection_attachment:create',
  'inspection_attachment:update',
  'inspection_attachment:archive',
  'inspection_attachment:restore',
]

const ADMIN_PERMISSIONS: Permission[] = [...OWNER_PERMISSIONS]

const ESTIMATOR_PERMISSIONS: Permission[] = [
  'company:read',
  'tenant:data:read',
  'tenant:data:create',
  'tenant:data:update',
  'customer:read',
  'customer:create',
  'customer:update',
  'project:read',
  'project:create',
  'project:update',
  'project:change_status',
  'inspection:read',
  'inspection:create',
  'inspection:update',
  'inspection:mark_ready',
  'inspection:reopen',
  'inspection_attachment:read',
  'inspection_attachment:create',
  'inspection_attachment:update',
  'inspection_attachment:archive',
  'inspection_attachment:restore',
]

const FIELD_PERMISSIONS: Permission[] = [
  'company:read',
  'tenant:data:read',
  'customer:read',
  'project:read',
  'inspection:read',
  'inspection:create',
  'inspection:update',
  'inspection:mark_ready',
  'inspection_attachment:read',
  'inspection_attachment:create',
  'inspection_attachment:update',
]

export const ROLE_PERMISSIONS: Readonly<Record<MembershipRole, ReadonlySet<Permission>>> = {
  OWNER: new Set(OWNER_PERMISSIONS),
  ADMIN: new Set(ADMIN_PERMISSIONS),
  ESTIMATOR: new Set(ESTIMATOR_PERMISSIONS),
  FIELD: new Set(FIELD_PERMISSIONS),
}

export function permissionsForRole(role: MembershipRole): ReadonlySet<Permission> {
  return ROLE_PERMISSIONS[role]
}

export function roleHasPermission(role: MembershipRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].has(permission)
}
