import { describe, expect, it } from 'vitest'
import { createEvent } from 'h3'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { getClientIp } from '../../../../server/lib/rate-limit/client-ip'

function createMockEvent(headers: Record<string, string> = {}) {
  const socket = new Socket()
  const req = new IncomingMessage(socket)
  Object.assign(req.headers, headers)
  const res = new ServerResponse(req)
  return createEvent(req, res)
}

describe('getClientIp', () => {
  it('ignores forwarded headers when proxy is not trusted', () => {
    const event = createMockEvent({ 'x-forwarded-for': '203.0.113.10' })

    expect(getClientIp(event, false)).toBe('127.0.0.1')
  })

  it('uses the first forwarded IP when proxy is trusted', () => {
    const event = createMockEvent({ 'x-forwarded-for': '203.0.113.10, 10.0.0.1' })

    expect(getClientIp(event, true)).toBe('203.0.113.10')
  })

  it('falls back to x-real-ip when trusted', () => {
    const event = createMockEvent({ 'x-real-ip': '198.51.100.4' })

    expect(getClientIp(event, true)).toBe('198.51.100.4')
  })
})
