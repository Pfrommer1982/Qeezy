import { describe, expect, it } from 'vitest'
import { createEvent } from 'h3'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  clearSessionCookies,
  readSessionCookies,
  writeSessionCookies,
} from '../../../server/utils/session'

function createMockEvent(cookieHeader?: string) {
  const socket = new Socket()
  const req = new IncomingMessage(socket)
  if (cookieHeader) {
    req.headers.cookie = cookieHeader
  }
  const res = new ServerResponse(req)
  return createEvent(req, res)
}

describe('session cookies', () => {
  it('writes session cookies to the response', () => {
    const event = createMockEvent()

    writeSessionCookies(event, {
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
      user: { id: '1', email: 'a@b.c', emailConfirmed: true },
    })

    const setCookieHeader = event.node.res.getHeader('set-cookie')
    expect(setCookieHeader).toEqual(
      expect.arrayContaining([
        expect.stringContaining(`${ACCESS_TOKEN_COOKIE}=access-token`),
        expect.stringContaining(`${REFRESH_TOKEN_COOKIE}=refresh-token`),
      ]),
    )
  })

  it('reads session cookies from the request', () => {
    const event = createMockEvent(
      `${ACCESS_TOKEN_COOKIE}=access-token; ${REFRESH_TOKEN_COOKIE}=refresh-token`,
    )

    const cookies = readSessionCookies(event)
    expect(cookies.accessToken).toBe('access-token')
    expect(cookies.refreshToken).toBe('refresh-token')
  })

  it('clears session cookies on the response', () => {
    const event = createMockEvent()

    clearSessionCookies(event)

    const setCookieHeader = event.node.res.getHeader('set-cookie')
    expect(setCookieHeader).toEqual(
      expect.arrayContaining([
        expect.stringContaining(`${ACCESS_TOKEN_COOKIE}=`),
        expect.stringContaining(`${REFRESH_TOKEN_COOKIE}=`),
      ]),
    )
  })
})
