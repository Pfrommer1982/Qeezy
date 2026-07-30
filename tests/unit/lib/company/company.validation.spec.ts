import { describe, expect, it } from 'vitest'
import { CompanyError } from '../../../../app/lib/company/company.errors'
import {
  slugifyCompanyName,
  validateCreateCompanyInput,
  validateUpdateCompanyInput,
} from '../../../../app/lib/company/company.validation'

describe('company validation', () => {
  it('validates required create fields', () => {
    const input = validateCreateCompanyInput({
      name: ' Demo BV ',
      email: 'Owner@Example.com',
      country: 'nl',
    })

    expect(input.name).toBe('Demo BV')
    expect(input.email).toBe('owner@example.com')
    expect(input.country).toBe('NL')
  })

  it('rejects invalid email on create', () => {
    expect(() =>
      validateCreateCompanyInput({
        name: 'Demo BV',
        email: 'invalid',
        country: 'NL',
      }),
    ).toThrow(CompanyError)
  })

  it('normalizes website without protocol', () => {
    const input = validateCreateCompanyInput({
      name: 'Demo BV',
      email: 'owner@example.com',
      country: 'NL',
      website: 'example.com',
    })

    expect(input.website).toBe('https://example.com')
  })

  it('generates safe slugs', () => {
    expect(slugifyCompanyName('Demo Schilders B.V.')).toBe('demo-schilders-b-v')
    expect(slugifyCompanyName('!!!')).toBe('company')
  })

  it('requires at least one update field', () => {
    expect(() => validateUpdateCompanyInput({})).toThrow(CompanyError)
  })

  it('rejects client-controlled onboarding status updates', () => {
    expect(() =>
      validateUpdateCompanyInput({
        name: 'Updated',
        onboardingStatus: 'COMPLETE',
      }),
    ).toThrow(CompanyError)
  })
})
