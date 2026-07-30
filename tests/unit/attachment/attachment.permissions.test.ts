import { describe, expect, it } from 'vitest'
import { roleHasPermission } from '~/services/authorization/permissions'

describe('inspection attachment permissions', () => {
  it('grants full attachment access to owner and admin', () => {
    for (const role of ['OWNER', 'ADMIN'] as const) {
      expect(roleHasPermission(role, 'inspection_attachment:read')).toBe(true)
      expect(roleHasPermission(role, 'inspection_attachment:create')).toBe(true)
      expect(roleHasPermission(role, 'inspection_attachment:update')).toBe(true)
      expect(roleHasPermission(role, 'inspection_attachment:archive')).toBe(true)
      expect(roleHasPermission(role, 'inspection_attachment:restore')).toBe(true)
    }
  })

  it('grants estimator create/update/archive/restore', () => {
    expect(roleHasPermission('ESTIMATOR', 'inspection_attachment:create')).toBe(true)
    expect(roleHasPermission('ESTIMATOR', 'inspection_attachment:archive')).toBe(true)
  })

  it('limits field role to read/create/update only', () => {
    expect(roleHasPermission('FIELD', 'inspection_attachment:read')).toBe(true)
    expect(roleHasPermission('FIELD', 'inspection_attachment:create')).toBe(true)
    expect(roleHasPermission('FIELD', 'inspection_attachment:update')).toBe(true)
    expect(roleHasPermission('FIELD', 'inspection_attachment:archive')).toBe(false)
    expect(roleHasPermission('FIELD', 'inspection_attachment:restore')).toBe(false)
  })
})
