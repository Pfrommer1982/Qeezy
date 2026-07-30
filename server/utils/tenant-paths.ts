export function isTenantOptionalPath(path: string): boolean {
  if (path === '/api/companies' || path.startsWith('/api/auth/')) {
    return true
  }

  return false
}
