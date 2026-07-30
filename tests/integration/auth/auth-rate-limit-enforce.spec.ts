import { describe, expect, it, beforeEach } from 'vitest'
import { createEvent } from 'h3'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { enforceAuthRateLimit, resetAuthRateLimitsForTests } from '../../../server/utils/auth-rate-limit'

function createMockEvent() {
  const socket = new Socket()
  const req = new IncomingMessage(socket)
  const res = new ServerResponse(req)
  return createEvent(req, res)
}

describe('enforceAuthRateLimit', () => {
  beforeEach(() => {
    resetAuthRateLimitsForTests()
  })

  it('sets Retry-After when rejecting auth requests', () => {
    const event = createMockEvent()

    for (let index = 0; index < 5; index += 1) {
      enforceAuthRateLimit(event, 'signup')
    }

    expect(() => enforceAuthRateLimit(event, 'signup')).toThrowError()
    expect(event.node.res.getHeader('retry-after')).toBeDefined()
  })
})
