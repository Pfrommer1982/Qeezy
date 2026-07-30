/**
 * Fixed-point decimal arithmetic (3 decimal places) for geometry calculations.
 * Avoids JavaScript floating-point as authoritative storage math.
 */
const SCALE = 1000n

export function normalizeDecimalInput(value: string | number): string {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new Error('Invalid decimal')
    }
    value = String(value)
  }
  const trimmed = value.trim().replace(',', '.')
  if (!/^-?\d+(\.\d{0,3})?$/.test(trimmed)) {
    throw new Error('Invalid decimal format')
  }
  return trimmed
}

function toMilli(value: string): bigint {
  const normalized = normalizeDecimalInput(value)
  const negative = normalized.startsWith('-')
  const abs = negative ? normalized.slice(1) : normalized
  const [whole, frac = ''] = abs.split('.')
  const fracPadded = (frac + '000').slice(0, 3)
  const milli = BigInt(whole || '0') * SCALE + BigInt(fracPadded)
  return negative ? -milli : milli
}

function fromMilli(milli: bigint): string {
  const negative = milli < 0n
  const abs = negative ? -milli : milli
  const whole = abs / SCALE
  const frac = abs % SCALE
  const fracStr = frac.toString().padStart(3, '0').replace(/0+$/, '')
  const result = fracStr.length > 0 ? `${whole}.${fracStr}` : whole.toString()
  return negative ? `-${result}` : result
}

export function addDecimal(a: string, b: string): string {
  return fromMilli(toMilli(a) + toMilli(b))
}

export function subtractDecimal(a: string, b: string): string {
  return fromMilli(toMilli(a) - toMilli(b))
}

export function multiplyDecimal(a: string, b: string): string {
  const aMilli = toMilli(a)
  const bMilli = toMilli(b)
  const product = (aMilli * bMilli) / SCALE
  return fromMilli(product)
}

export function compareDecimal(a: string, b: string): -1 | 0 | 1 {
  const diff = toMilli(a) - toMilli(b)
  if (diff < 0n) return -1
  if (diff > 0n) return 1
  return 0
}

export function isPositiveDecimal(value: string): boolean {
  return compareDecimal(value, '0') > 0
}

export function isZeroDecimal(value: string): boolean {
  return compareDecimal(value, '0') === 0
}

export const MAX_DIMENSION = '999.999'
export const MAX_COUNT = 9999

export function formatDisplayDecimal(value: string, places = 2): string {
  const normalized = normalizeDecimalInput(value)
  const [whole, frac = ''] = normalized.split('.')
  if (places === 0) return whole
  const padded = (frac + '000000').slice(0, places)
  return `${whole}.${padded}`
}
