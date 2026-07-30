import { CompanyError } from '~/lib/company/company.errors'
import type { CreateCompanyInput, UpdateCompanyInput } from '~/types/company'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const COUNTRY_PATTERN = /^[A-Z]{2}$/
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function normalizeOptionalString(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null
  }

  if (typeof value !== 'string') {
    throw new CompanyError('COMPANY_VALIDATION_ERROR')
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function requireNonEmptyString(value: unknown, fieldName: string): string {
  if (typeof value !== 'string') {
    throw new CompanyError('COMPANY_VALIDATION_ERROR', `${fieldName} is required.`)
  }

  const trimmed = value.trim()
  if (!trimmed) {
    throw new CompanyError('COMPANY_VALIDATION_ERROR', `${fieldName} is required.`)
  }

  return trimmed
}

export function normalizeCountry(value: unknown): string {
  const country = requireNonEmptyString(value, 'country').toUpperCase()
  if (!COUNTRY_PATTERN.test(country)) {
    throw new CompanyError('COMPANY_VALIDATION_ERROR', 'country must be a two-letter ISO code.')
  }
  return country
}

export function normalizeEmail(value: unknown): string {
  const email = requireNonEmptyString(value, 'email').toLowerCase()
  if (!EMAIL_PATTERN.test(email)) {
    throw new CompanyError('COMPANY_VALIDATION_ERROR', 'email is invalid.')
  }
  return email
}

export function normalizeWebsite(value: unknown): string | null {
  const website = normalizeOptionalString(value)
  if (!website) {
    return null
  }

  if (/^https?:\/\//i.test(website)) {
    return website
  }

  return `https://${website}`
}

export function slugifyCompanyName(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)

  if (!slug || !SLUG_PATTERN.test(slug)) {
    return 'company'
  }

  return slug
}

export function validateCreateCompanyInput(body: unknown): CreateCompanyInput {
  if (!body || typeof body !== 'object') {
    throw new CompanyError('COMPANY_VALIDATION_ERROR')
  }

  const record = body as Record<string, unknown>

  return {
    name: requireNonEmptyString(record.name, 'name'),
    email: normalizeEmail(record.email),
    country: normalizeCountry(record.country),
    phone: normalizeOptionalString(record.phone),
    website: normalizeWebsite(record.website),
    street: normalizeOptionalString(record.street),
    houseNumber: normalizeOptionalString(record.houseNumber),
    postalCode: normalizeOptionalString(record.postalCode),
    city: normalizeOptionalString(record.city),
    vatNumber: normalizeOptionalString(record.vatNumber),
    chamberOfCommerceNumber: normalizeOptionalString(record.chamberOfCommerceNumber),
    logoUrl: normalizeOptionalString(record.logoUrl),
  }
}

export function validateUpdateCompanyInput(body: unknown): UpdateCompanyInput {
  if (!body || typeof body !== 'object') {
    throw new CompanyError('COMPANY_VALIDATION_ERROR')
  }

  const record = body as Record<string, unknown>
  const input: UpdateCompanyInput = {}

  if ('name' in record) {
    input.name = requireNonEmptyString(record.name, 'name')
  }
  if ('email' in record) {
    input.email = normalizeEmail(record.email)
  }
  if ('country' in record) {
    input.country = normalizeCountry(record.country)
  }
  if ('phone' in record) {
    input.phone = normalizeOptionalString(record.phone)
  }
  if ('website' in record) {
    input.website = normalizeWebsite(record.website)
  }
  if ('street' in record) {
    input.street = normalizeOptionalString(record.street)
  }
  if ('houseNumber' in record) {
    input.houseNumber = normalizeOptionalString(record.houseNumber)
  }
  if ('postalCode' in record) {
    input.postalCode = normalizeOptionalString(record.postalCode)
  }
  if ('city' in record) {
    input.city = normalizeOptionalString(record.city)
  }
  if ('vatNumber' in record) {
    input.vatNumber = normalizeOptionalString(record.vatNumber)
  }
  if ('chamberOfCommerceNumber' in record) {
    input.chamberOfCommerceNumber = normalizeOptionalString(record.chamberOfCommerceNumber)
  }
  if ('logoUrl' in record) {
    input.logoUrl = normalizeOptionalString(record.logoUrl)
  }
  if ('onboardingStatus' in record) {
    throw new CompanyError('COMPANY_VALIDATION_ERROR', 'onboardingStatus cannot be set directly.')
  }

  if (Object.keys(input).length === 0) {
    throw new CompanyError('COMPANY_VALIDATION_ERROR', 'At least one field is required.')
  }

  return input
}
