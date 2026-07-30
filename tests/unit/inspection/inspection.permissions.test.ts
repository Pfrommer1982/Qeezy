import { describe, expect, it } from 'vitest'
import {
  permissionsForRole,
  roleHasPermission,
} from '../../../app/services/authorization/permissions'
import type { Permission } from '../../../app/types/permissions'

const INSPECTION_PERMISSIONS: Permission[] = [
  'inspection:read',
  'inspection:create',
  'inspection:update',
  'inspection:mark_ready',
  'inspection:reopen',
  'inspection:archive',
  'inspection:restore',
]

describe('inspection permissions', () => {
  it('grants all inspection permissions to OWNER and ADMIN', () => {
    for (const role of ['OWNER', 'ADMIN'] as const) {
      for (const permission of INSPECTION_PERMISSIONS) {
        expect(roleHasPermission(role, permission)).toBe(true)
        expect(permissionsForRole(role).has(permission)).toBe(true)
      }
    }
  })

  it('grants ESTIMATOR inspection permissions except archive and restore', () => {
    expect(roleHasPermission('ESTIMATOR', 'inspection:read')).toBe(true)
    expect(roleHasPermission('ESTIMATOR', 'inspection:create')).toBe(true)
    expect(roleHasPermission('ESTIMATOR', 'inspection:update')).toBe(true)
    expect(roleHasPermission('ESTIMATOR', 'inspection:mark_ready')).toBe(true)
    expect(roleHasPermission('ESTIMATOR', 'inspection:reopen')).toBe(true)
    expect(roleHasPermission('ESTIMATOR', 'inspection:archive')).toBe(false)
    expect(roleHasPermission('ESTIMATOR', 'inspection:restore')).toBe(false)
  })

  it('restricts FIELD to read, create, update, and mark_ready', () => {
    expect(roleHasPermission('FIELD', 'inspection:read')).toBe(true)
    expect(roleHasPermission('FIELD', 'inspection:create')).toBe(true)
    expect(roleHasPermission('FIELD', 'inspection:update')).toBe(true)
    expect(roleHasPermission('FIELD', 'inspection:mark_ready')).toBe(true)
    expect(roleHasPermission('FIELD', 'inspection:reopen')).toBe(false)
    expect(roleHasPermission('FIELD', 'inspection:archive')).toBe(false)
    expect(roleHasPermission('FIELD', 'inspection:restore')).toBe(false)
  })
})
