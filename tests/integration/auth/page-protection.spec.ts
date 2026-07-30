import { describe, expect, it } from 'vitest'
import {
  buildLoginUrl,
  resolveAuthRedirect,
  resolvePostLoginPath,
  sanitizeReturnPath,
} from '../../../app/utils/auth-routes'

describe('SSR page protection routing', () => {
  it('redirects unauthenticated users to login with a safe return path', () => {
    expect(resolveAuthRedirect('/dashboard', false, '/login', '/dashboard')).toBe(
      buildLoginUrl('/dashboard'),
    )
  })

  it('allows authenticated access to protected routes', () => {
    expect(resolveAuthRedirect('/dashboard', true, '/login', '/dashboard')).toBeNull()
  })

  it('redirects authenticated users away from guest-only routes', () => {
    expect(resolveAuthRedirect('/login', true, '/login', '/dashboard')).toBe('/dashboard')
  })

  it('prevents open redirects in post-login paths', () => {
    expect(resolvePostLoginPath('https://evil.test/phish', '/dashboard')).toBe('/dashboard')
    expect(sanitizeReturnPath('//evil.test')).toBeNull()
  })
})
