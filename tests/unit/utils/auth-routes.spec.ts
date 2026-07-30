import { describe, expect, it } from 'vitest'
import {
  buildLoginUrl,
  isGuestOnlyRoute,
  isProtectedRoute,
  resolveAuthRedirect,
  resolvePostLoginPath,
  sanitizeReturnPath,
} from '../../../app/utils/auth-routes'
import { ROUTES } from '../../../app/config/routes'

describe('auth-routes', () => {
  it('detects protected routes', () => {
    expect(isProtectedRoute('/dashboard')).toBe(true)
    expect(isProtectedRoute('/login')).toBe(false)
  })

  it('detects guest-only routes', () => {
    expect(isGuestOnlyRoute('/login')).toBe(true)
    expect(isGuestOnlyRoute('/signup')).toBe(true)
    expect(isGuestOnlyRoute('/dashboard')).toBe(false)
  })

  it('builds login URLs with safe return paths', () => {
    expect(buildLoginUrl('/dashboard')).toBe(`${ROUTES.LOGIN}?redirect=${encodeURIComponent('/dashboard')}`)
    expect(buildLoginUrl('https://evil.test')).toBe(ROUTES.LOGIN)
    expect(buildLoginUrl('/login')).toBe(ROUTES.LOGIN)
  })

  it('prevents open redirects', () => {
    expect(sanitizeReturnPath('https://evil.test')).toBeNull()
    expect(sanitizeReturnPath('//evil.test')).toBeNull()
    expect(sanitizeReturnPath('/login')).toBeNull()
    expect(sanitizeReturnPath('/dashboard/settings')).toBe('/dashboard/settings')
  })

  it('redirects unauthenticated users from protected routes to login', () => {
    expect(resolveAuthRedirect('/dashboard', false, ROUTES.LOGIN, ROUTES.DASHBOARD)).toBe(
      `${ROUTES.LOGIN}?redirect=${encodeURIComponent('/dashboard')}`,
    )
  })

  it('redirects authenticated users away from guest-only routes', () => {
    expect(resolveAuthRedirect('/login', true, ROUTES.LOGIN, ROUTES.DASHBOARD)).toBe(
      ROUTES.DASHBOARD,
    )
  })

  it('returns authenticated users to a safe requested path from guest routes', () => {
    expect(
      resolveAuthRedirect('/login', true, ROUTES.LOGIN, ROUTES.DASHBOARD, '/dashboard'),
    ).toBe('/dashboard')
  })

  it('resolves post-login paths safely', () => {
    expect(resolvePostLoginPath('/dashboard', ROUTES.DASHBOARD)).toBe('/dashboard')
    expect(resolvePostLoginPath('https://evil.test', ROUTES.DASHBOARD)).toBe(ROUTES.DASHBOARD)
  })
})
