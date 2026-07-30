export type Permission =
  | 'company:read'
  | 'company:update'
  | 'tenant:data:read'
  | 'tenant:data:create'
  | 'tenant:data:update'
  | 'tenant:data:delete'
  | 'customer:read'
  | 'customer:create'
  | 'customer:update'
  | 'customer:archive'
  | 'customer:restore'
  | 'project:read'
  | 'project:create'
  | 'project:update'
  | 'project:change_status'
  | 'project:archive'
  | 'project:restore'
  | 'inspection:read'
  | 'inspection:create'
  | 'inspection:update'
  | 'inspection:mark_ready'
  | 'inspection:reopen'
  | 'inspection:archive'
  | 'inspection:restore'
  | 'inspection_attachment:read'
  | 'inspection_attachment:create'
  | 'inspection_attachment:update'
  | 'inspection_attachment:archive'
  | 'inspection_attachment:restore'

export const ALL_PERMISSIONS: readonly Permission[] = [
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
] as const
