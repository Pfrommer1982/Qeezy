import { describe, expect, it } from 'vitest'
import { createEvent } from 'h3'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import {
  clearSupabaseOAuthStorage,
  createSupabaseCookieStorage,
} from '../../../../app/lib/auth/supabase-cookie-storage'

function createMockEvent() {
  const socket = new Socket()
  const req = new IncomingMessage(socket)
  const res = new ServerResponse(req)
  return createEvent(req, res)
}

describe('supabase cookie storage', () => {
  it('persists multiple keys in one cookie within the same request', () => {
    const event = createMockEvent()
    const storage = createSupabaseCookieStorage(event)

    storage.setItem('sb-test-auth-token-code-verifier', 'verifier-123')
    storage.setItem('sb-test-auth-token', '{"access_token":"abc"}')

    expect(storage.getItem('sb-test-auth-token-code-verifier')).toBe('verifier-123')
    expect(storage.getItem('sb-test-auth-token')).toBe('{"access_token":"abc"}')

    const setCookieHeader = event.node.res.getHeader('set-cookie')
    const headerValue = Array.isArray(setCookieHeader) ? setCookieHeader.join(';') : setCookieHeader
    expect(headerValue).toContain('qeezy-supabase-auth=')
  })

  it('reads persisted storage on a follow-up request', () => {
    const startEvent = createMockEvent()
    const storage = createSupabaseCookieStorage(startEvent)
    storage.setItem('sb-test-auth-token-code-verifier', 'verifier-456')

    const setCookieHeader = startEvent.node.res.getHeader('set-cookie')
    const headerValue = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader
    const cookiePair = headerValue?.split(';')[0]
    expect(cookiePair).toBeDefined()

    const followUpEvent = createMockEvent()
    followUpEvent.node.req.headers.cookie = cookiePair!.split(';')[0]

    const followUpStorage = createSupabaseCookieStorage(followUpEvent)
    expect(followUpStorage.getItem('sb-test-auth-token-code-verifier')).toBe('verifier-456')
  })

  it('clears oauth storage cookie', () => {
    const event = createMockEvent()
    const storage = createSupabaseCookieStorage(event)
    storage.setItem('key', 'value')

    clearSupabaseOAuthStorage(event)

    const followUpStorage = createSupabaseCookieStorage(event)
    expect(followUpStorage.getItem('key')).toBeNull()
  })
})
