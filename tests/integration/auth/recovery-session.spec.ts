import { describe, expect, it, beforeEach } from 'vitest'
import { createEvent } from 'h3'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import {
  RECOVERY_COOKIE,
  clearRecoveryState,
  createRecoveryNonce,
  finalizeRecoveryState,
  hasRecoveryState,
  persistRecoveryState,
  readRecoveryState,
  resetRecoveryStateForTests,
} from '../../../server/utils/recovery-session'

function createMockEvent(cookieHeader?: string) {
  const socket = new Socket()
  const req = new IncomingMessage(socket)
  if (cookieHeader) {
    req.headers.cookie = cookieHeader
  }
  const res = new ServerResponse(req)
  return createEvent(req, res)
}

function extractCookiePair(event: ReturnType<typeof createMockEvent>): string {
  const setCookieHeader = event.node.res.getHeader('set-cookie')
  const headerValue = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader
  return headerValue?.split(';')[0] ?? ''
}

describe('recovery-session', () => {
  beforeEach(() => {
    resetRecoveryStateForTests()
  })

  it('persists and reads recovery state from an httpOnly cookie', () => {
    const writeEvent = createMockEvent()
    const nonce = createRecoveryNonce()

    persistRecoveryState(writeEvent, 'access-token', 'refresh-token', nonce)

    const cookiePair = extractCookiePair(writeEvent)
    expect(cookiePair).toContain(`${RECOVERY_COOKIE}=`)

    const readEvent = createMockEvent(cookiePair)
    expect(hasRecoveryState(readEvent)).toBe(true)
    expect(readRecoveryState(readEvent)).toEqual({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      nonce,
    })
  })

  it('prevents replay after recovery is finalized', () => {
    const writeEvent = createMockEvent()
    const nonce = createRecoveryNonce()

    persistRecoveryState(writeEvent, 'access-token', 'refresh-token', nonce)
    const readEvent = createMockEvent(extractCookiePair(writeEvent))

    finalizeRecoveryState(readEvent, nonce)

    expect(hasRecoveryState(readEvent)).toBe(false)
    expect(readRecoveryState(readEvent)).toBeNull()
  })

  it('clears temporary recovery cookies', () => {
    const writeEvent = createMockEvent()
    persistRecoveryState(writeEvent, 'access-token', 'refresh-token', createRecoveryNonce())
    const readEvent = createMockEvent(extractCookiePair(writeEvent))

    clearRecoveryState(readEvent)

    const setCookieHeader = readEvent.node.res.getHeader('set-cookie')
    const headerValue = Array.isArray(setCookieHeader) ? setCookieHeader.join(';') : setCookieHeader
    expect(headerValue).toContain(`${RECOVERY_COOKIE}=`)
  })
})
