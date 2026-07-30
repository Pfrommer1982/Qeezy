import { deleteCookie, getCookie, setCookie, type H3Event } from 'h3'

export const RECOVERY_COOKIE = 'qeezy-recovery-state'
export const RECOVERY_MAX_AGE_SECONDS = 900

const RECOVERY_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
}

interface RecoveryCookiePayload {
  accessToken: string
  refreshToken: string
  nonce: string
}

const consumedRecoveryNonces = new Set<string>()

function encodePayload(payload: RecoveryCookiePayload): string {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
}

function decodePayload(raw: string): RecoveryCookiePayload | null {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'))
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof (parsed as RecoveryCookiePayload).accessToken === 'string' &&
      typeof (parsed as RecoveryCookiePayload).refreshToken === 'string' &&
      typeof (parsed as RecoveryCookiePayload).nonce === 'string'
    ) {
      return parsed as RecoveryCookiePayload
    }
  } catch {
    return null
  }

  return null
}

export function createRecoveryNonce(): string {
  return crypto.randomUUID()
}

export function persistRecoveryState(
  event: H3Event,
  accessToken: string,
  refreshToken: string,
  nonce: string,
): void {
  setCookie(event, RECOVERY_COOKIE, encodePayload({ accessToken, refreshToken, nonce }), {
    ...RECOVERY_COOKIE_OPTIONS,
    maxAge: RECOVERY_MAX_AGE_SECONDS,
  })
}

export function readRecoveryState(event: H3Event): RecoveryCookiePayload | null {
  const raw = getCookie(event, RECOVERY_COOKIE)
  if (!raw) {
    return null
  }

  const payload = decodePayload(raw)
  if (!payload) {
    return null
  }

  if (consumedRecoveryNonces.has(payload.nonce)) {
    return null
  }

  return payload
}

export function clearRecoveryState(event: H3Event): void {
  deleteCookie(event, RECOVERY_COOKIE, { path: '/' })
}

export function finalizeRecoveryState(event: H3Event, nonce: string): void {
  consumedRecoveryNonces.add(nonce)
  clearRecoveryState(event)
}

export function consumeRecoveryState(event: H3Event): RecoveryCookiePayload | null {
  const payload = readRecoveryState(event)
  if (!payload) {
    return null
  }

  clearRecoveryState(event)
  return payload
}

export function hasRecoveryState(event: H3Event): boolean {
  return readRecoveryState(event) !== null
}

export function resetRecoveryStateForTests(): void {
  consumedRecoveryNonces.clear()
}
