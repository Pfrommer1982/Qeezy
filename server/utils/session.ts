import { deleteCookie, getCookie, setCookie, type H3Event } from 'h3'
import type { AuthSession } from '~/types/auth'

export const ACCESS_TOKEN_COOKIE = 'qeezy-access-token'
export const REFRESH_TOKEN_COOKIE = 'qeezy-refresh-token'

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
}

export interface SessionCookies {
  accessToken?: string
  refreshToken?: string
}

export function readSessionCookies(event: H3Event): SessionCookies {
  return {
    accessToken: getCookie(event, ACCESS_TOKEN_COOKIE),
    refreshToken: getCookie(event, REFRESH_TOKEN_COOKIE),
  }
}

export function writeSessionCookies(event: H3Event, session: AuthSession): void {
  const maxAge = Math.max(session.expiresAt - Math.floor(Date.now() / 1000), 60)

  setCookie(event, ACCESS_TOKEN_COOKIE, session.accessToken, {
    ...COOKIE_OPTIONS,
    maxAge,
  })

  setCookie(event, REFRESH_TOKEN_COOKIE, session.refreshToken, {
    ...COOKIE_OPTIONS,
    maxAge: 60 * 60 * 24 * 30,
  })
}

export function clearSessionCookies(event: H3Event): void {
  deleteCookie(event, ACCESS_TOKEN_COOKIE, { path: '/' })
  deleteCookie(event, REFRESH_TOKEN_COOKIE, { path: '/' })
}

export function persistSession(event: H3Event, session: AuthSession | null): void {
  if (session) {
    writeSessionCookies(event, session)
    return
  }
  clearSessionCookies(event)
}
