import type { H3Event } from 'h3'
import { getRequestHeader, getRequestIP } from 'h3'

function isValidIp(value: string): boolean {
  return Boolean(value) && !value.includes(' ')
}

export function getClientIp(event: H3Event, trustProxy: boolean): string {
  if (trustProxy) {
    const forwardedFor = getRequestHeader(event, 'x-forwarded-for')
    if (forwardedFor) {
      const clientIp = forwardedFor.split(',')[0]?.trim()
      if (clientIp && isValidIp(clientIp)) {
        return clientIp
      }
    }

    const realIp = getRequestHeader(event, 'x-real-ip')?.trim()
    if (realIp && isValidIp(realIp)) {
      return realIp
    }
  }

  return getRequestIP(event, { xForwardedFor: false }) ?? '127.0.0.1'
}
