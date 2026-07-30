import { CustomerError } from '~/lib/customer/customer.errors'
import type {
  CreateCustomerInput,
  CustomerListQuery,
  CustomerSort,
  CustomerType,
  UpdateCustomerInput,
} from '~/types/customer'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const COUNTRY_PATTERN = /^[A-Z]{2}$/
function containsControlCharacters(value: string): boolean {
  for (const char of value) {
    const code = char.charCodeAt(0)
    if (code <= 8 || code === 11 || code === 12 || (code >= 14 && code <= 31) || code === 127) {
      return true
    }
  }
  return false
}
const CUSTOMER_ID_PATTERN = /^[a-z0-9_]{8,64}$/i

export const FIELD_MAX_LENGTHS = {
  firstName: 100,
  lastName: 100,
  companyName: 200,
  displayName: 250,
  email: 320,
  phone: 50,
  secondaryPhone: 50,
  street: 200,
  houseNumber: 20,
  houseNumberAddition: 20,
  postalCode: 20,
  city: 100,
  country: 2,
  notes: 5000,
  search: 200,
} as const

export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 100
export const MIN_SEARCH_LENGTH = 2

const FORBIDDEN_UPDATE_FIELDS = new Set([
  'id',
  'companyId',
  'displayName',
  'archivedAt',
  'createdAt',
  'updatedAt',
])

function rejectControlCharacters(value: string, fieldName: string): string {
  if (containsControlCharacters(value)) {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR', `${fieldName} contains invalid characters.`)
  }
  return value
}

function normalizeOptionalString(
  value: unknown,
  fieldName: string,
  maxLength: number,
): string | null {
  if (value === null || value === undefined) {
    return null
  }

  if (typeof value !== 'string') {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR', `${fieldName} must be a string.`)
  }

  const trimmed = rejectControlCharacters(value.trim(), fieldName)
  if (!trimmed) {
    return null
  }

  if (trimmed.length > maxLength) {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR', `${fieldName} is too long.`)
  }

  return trimmed
}

function requireNonEmptyString(value: unknown, fieldName: string, maxLength: number): string {
  const normalized = normalizeOptionalString(value, fieldName, maxLength)
  if (!normalized) {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR', `${fieldName} is required.`)
  }
  return normalized
}

export function normalizeCountry(value: unknown): string {
  const country = requireNonEmptyString(value, 'country', FIELD_MAX_LENGTHS.country).toUpperCase()
  if (!COUNTRY_PATTERN.test(country)) {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR', 'country must be a two-letter ISO code.')
  }
  return country
}

export function normalizeEmail(value: unknown): string | null {
  const email = normalizeOptionalString(value, 'email', FIELD_MAX_LENGTHS.email)
  if (!email) {
    return null
  }

  const lower = email.toLowerCase()
  if (!EMAIL_PATTERN.test(lower)) {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR', 'email is invalid.')
  }
  return lower
}

export function normalizeDutchPostalCode(value: string | null): string | null {
  if (!value) {
    return null
  }

  const compact = value.replace(/\s+/g, '').toUpperCase()
  const match = compact.match(/^(\d{4})([A-Z]{2})$/)
  if (match) {
    return `${match[1]} ${match[2]}`
  }

  return value
}

export function normalizeCustomerType(value: unknown): CustomerType {
  if (value !== 'PRIVATE' && value !== 'BUSINESS') {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR', 'type must be PRIVATE or BUSINESS.')
  }
  return value
}

export function computeDisplayName(input: {
  type: CustomerType
  firstName?: string | null
  lastName?: string | null
  companyName?: string | null
}): string {
  if (input.type === 'BUSINESS') {
    const companyName = input.companyName?.trim()
    if (!companyName) {
      throw new CustomerError('CUSTOMER_VALIDATION_ERROR', 'companyName is required for business customers.')
    }
    return companyName
  }

  const firstName = input.firstName?.trim()
  const lastName = input.lastName?.trim()
  if (!firstName || !lastName) {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR', 'firstName and lastName are required for private customers.')
  }

  return `${firstName} ${lastName}`.replace(/\s+/g, ' ').trim()
}

export function validateCreateCustomerInput(body: unknown): CreateCustomerInput {
  if (!body || typeof body !== 'object') {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR')
  }

  const record = body as Record<string, unknown>
  rejectForbiddenFields(record)

  const type = normalizeCustomerType(record.type)
  const input: CreateCustomerInput = {
    type,
    firstName: normalizeOptionalString(record.firstName, 'firstName', FIELD_MAX_LENGTHS.firstName),
    lastName: normalizeOptionalString(record.lastName, 'lastName', FIELD_MAX_LENGTHS.lastName),
    companyName: normalizeOptionalString(record.companyName, 'companyName', FIELD_MAX_LENGTHS.companyName),
    email: normalizeEmail(record.email),
    phone: normalizeOptionalString(record.phone, 'phone', FIELD_MAX_LENGTHS.phone),
    secondaryPhone: normalizeOptionalString(
      record.secondaryPhone,
      'secondaryPhone',
      FIELD_MAX_LENGTHS.secondaryPhone,
    ),
    street: normalizeOptionalString(record.street, 'street', FIELD_MAX_LENGTHS.street),
    houseNumber: normalizeOptionalString(record.houseNumber, 'houseNumber', FIELD_MAX_LENGTHS.houseNumber),
    houseNumberAddition: normalizeOptionalString(
      record.houseNumberAddition,
      'houseNumberAddition',
      FIELD_MAX_LENGTHS.houseNumberAddition,
    ),
    postalCode: normalizeDutchPostalCode(
      normalizeOptionalString(record.postalCode, 'postalCode', FIELD_MAX_LENGTHS.postalCode),
    ),
    city: normalizeOptionalString(record.city, 'city', FIELD_MAX_LENGTHS.city),
    country: normalizeCountry(record.country ?? 'NL'),
    notes: normalizeOptionalString(record.notes, 'notes', FIELD_MAX_LENGTHS.notes),
  }

  computeDisplayName(input)
  return input
}

export function validateUpdateCustomerInput(body: unknown): UpdateCustomerInput {
  if (!body || typeof body !== 'object') {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR')
  }

  const record = body as Record<string, unknown>
  rejectForbiddenFields(record)

  const input: UpdateCustomerInput = {}

  if ('type' in record) {
    input.type = normalizeCustomerType(record.type)
  }
  if ('firstName' in record) {
    input.firstName = normalizeOptionalString(record.firstName, 'firstName', FIELD_MAX_LENGTHS.firstName)
  }
  if ('lastName' in record) {
    input.lastName = normalizeOptionalString(record.lastName, 'lastName', FIELD_MAX_LENGTHS.lastName)
  }
  if ('companyName' in record) {
    input.companyName = normalizeOptionalString(
      record.companyName,
      'companyName',
      FIELD_MAX_LENGTHS.companyName,
    )
  }
  if ('email' in record) {
    input.email = normalizeEmail(record.email)
  }
  if ('phone' in record) {
    input.phone = normalizeOptionalString(record.phone, 'phone', FIELD_MAX_LENGTHS.phone)
  }
  if ('secondaryPhone' in record) {
    input.secondaryPhone = normalizeOptionalString(
      record.secondaryPhone,
      'secondaryPhone',
      FIELD_MAX_LENGTHS.secondaryPhone,
    )
  }
  if ('street' in record) {
    input.street = normalizeOptionalString(record.street, 'street', FIELD_MAX_LENGTHS.street)
  }
  if ('houseNumber' in record) {
    input.houseNumber = normalizeOptionalString(record.houseNumber, 'houseNumber', FIELD_MAX_LENGTHS.houseNumber)
  }
  if ('houseNumberAddition' in record) {
    input.houseNumberAddition = normalizeOptionalString(
      record.houseNumberAddition,
      'houseNumberAddition',
      FIELD_MAX_LENGTHS.houseNumberAddition,
    )
  }
  if ('postalCode' in record) {
    input.postalCode = normalizeDutchPostalCode(
      normalizeOptionalString(record.postalCode, 'postalCode', FIELD_MAX_LENGTHS.postalCode),
    )
  }
  if ('city' in record) {
    input.city = normalizeOptionalString(record.city, 'city', FIELD_MAX_LENGTHS.city)
  }
  if ('country' in record) {
    input.country = normalizeCountry(record.country)
  }
  if ('notes' in record) {
    input.notes = normalizeOptionalString(record.notes, 'notes', FIELD_MAX_LENGTHS.notes)
  }

  if (Object.keys(input).length === 0) {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR', 'At least one field is required.')
  }

  return input
}

export function validateCustomerId(id: unknown): string {
  if (typeof id !== 'string' || !CUSTOMER_ID_PATTERN.test(id)) {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR', 'customer id is invalid.')
  }
  return id
}

export function parseCustomerListQuery(query: Record<string, unknown>): CustomerListQuery {
  const archivedRaw = query.archived
  let archivedFilter: CustomerListQuery['archivedFilter'] = 'active'
  if (archivedRaw === 'true' || archivedRaw === true || archivedRaw === 'archived') {
    archivedFilter = 'archived'
  } else if (archivedRaw === 'all') {
    archivedFilter = 'all'
  }

  let search: string | undefined
  if (typeof query.search === 'string') {
    const trimmed = query.search.trim()
    if (trimmed.length > FIELD_MAX_LENGTHS.search) {
      throw new CustomerError('CUSTOMER_VALIDATION_ERROR', 'search query is too long.')
    }
    if (trimmed.length >= MIN_SEARCH_LENGTH) {
      search = trimmed
    }
  }

  const page = parsePositiveInt(query.page, 1, 'page')
  const pageSize = Math.min(parsePositiveInt(query.pageSize, DEFAULT_PAGE_SIZE, 'pageSize'), MAX_PAGE_SIZE)
  const sort = parseSort(query.sort)

  return {
    search,
    archivedFilter,
    page,
    pageSize,
    sort,
  }
}

function parsePositiveInt(value: unknown, fallback: number, fieldName: string): number {
  if (value === undefined || value === null || value === '') {
    return fallback
  }

  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new CustomerError('CUSTOMER_VALIDATION_ERROR', `${fieldName} must be a positive integer.`)
  }

  return parsed
}

function parseSort(value: unknown): CustomerSort {
  if (value === undefined || value === null || value === '') {
    return 'name_asc'
  }

  if (
    value === 'name_asc' ||
    value === 'name_desc' ||
    value === 'newest' ||
    value === 'oldest'
  ) {
    return value
  }

  throw new CustomerError('CUSTOMER_VALIDATION_ERROR', 'sort is invalid.')
}

function rejectForbiddenFields(record: Record<string, unknown>): void {
  for (const key of Object.keys(record)) {
    if (FORBIDDEN_UPDATE_FIELDS.has(key)) {
      throw new CustomerError('CUSTOMER_VALIDATION_ERROR', `${key} cannot be set directly.`)
    }
  }
}
