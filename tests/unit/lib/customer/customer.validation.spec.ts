import { describe, expect, it } from 'vitest'
import {
  computeDisplayName,
  normalizeDutchPostalCode,
  parseCustomerListQuery,
  validateCreateCustomerInput,
  validateCustomerId,
  validateUpdateCustomerInput,
} from '../../../../app/lib/customer/customer.validation'
import { CustomerError } from '../../../../app/lib/customer/customer.errors'

describe('customer validation', () => {
  it('accepts valid private customer input', () => {
    const input = validateCreateCustomerInput({
      type: 'PRIVATE',
      firstName: 'Jan',
      lastName: 'Jansen',
      email: 'Jan@Example.nl',
      country: 'nl',
    })

    expect(input.firstName).toBe('Jan')
    expect(input.email).toBe('jan@example.nl')
    expect(computeDisplayName(input)).toBe('Jan Jansen')
  })

  it('rejects private customer without required names', () => {
    expect(() =>
      validateCreateCustomerInput({
        type: 'PRIVATE',
        firstName: 'Jan',
        country: 'NL',
      }),
    ).toThrow(CustomerError)
  })

  it('accepts valid business customer input', () => {
    const input = validateCreateCustomerInput({
      type: 'BUSINESS',
      companyName: 'Vastgoed BV',
      country: 'NL',
    })

    expect(computeDisplayName(input)).toBe('Vastgoed BV')
  })

  it('rejects business customer without company name', () => {
    expect(() =>
      validateCreateCustomerInput({
        type: 'BUSINESS',
        country: 'NL',
      }),
    ).toThrow(CustomerError)
  })

  it('normalizes whitespace and postal codes', () => {
    const input = validateCreateCustomerInput({
      type: 'PRIVATE',
      firstName: '  Jan  ',
      lastName: ' Jansen ',
      postalCode: '1234ab',
      country: 'NL',
    })

    expect(input.firstName).toBe('Jan')
    expect(input.postalCode).toBe('1234 AB')
  })

  it('rejects control characters', () => {
    expect(() =>
      validateCreateCustomerInput({
        type: 'PRIVATE',
        firstName: 'Jan\u0007',
        lastName: 'Jansen',
        country: 'NL',
      }),
    ).toThrow(CustomerError)
  })

  it('rejects mass-assignment of archivedAt', () => {
    expect(() =>
      validateUpdateCustomerInput({
        notes: 'Updated',
        archivedAt: new Date().toISOString(),
      }),
    ).toThrow(CustomerError)
  })

  it('validates customer id format', () => {
    expect(validateCustomerId('demo_customer_private01')).toBe('demo_customer_private01')
    expect(() => validateCustomerId('not valid')).toThrow(CustomerError)
  })

  it('parses archived list filter from archived or true query values', () => {
    expect(parseCustomerListQuery({ archived: 'archived' }).archivedFilter).toBe('archived')
    expect(parseCustomerListQuery({ archived: 'true' }).archivedFilter).toBe('archived')
    expect(parseCustomerListQuery({ archived: 'all' }).archivedFilter).toBe('all')
    expect(parseCustomerListQuery({}).archivedFilter).toBe('active')
  })
})

describe('normalizeDutchPostalCode', () => {
  it('formats compact Dutch postal codes', () => {
    expect(normalizeDutchPostalCode('1234ab')).toBe('1234 AB')
  })
})
