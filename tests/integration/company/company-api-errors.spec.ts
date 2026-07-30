import { describe, expect, it } from 'vitest'
import { mapCompanyErrorToApiError } from '../../../server/utils/company-route-error-map'
import { CompanyError } from '../../../app/lib/company/company.errors'

describe('company API errors', () => {
  it('maps validation errors to HTTP 400', () => {
    const apiError = mapCompanyErrorToApiError(new CompanyError('COMPANY_VALIDATION_ERROR'))
    expect(apiError.statusCode).toBe(400)
    expect(apiError.code).toBe('COMPANY_VALIDATION_ERROR')
    expect(apiError.category).toBe('validation')
  })

  it('maps duplicate company errors to HTTP 409', () => {
    const apiError = mapCompanyErrorToApiError(new CompanyError('COMPANY_ALREADY_EXISTS'))
    expect(apiError.statusCode).toBe(409)
    expect(apiError.code).toBe('COMPANY_ALREADY_EXISTS')
  })

  it('maps forbidden updates to HTTP 403', () => {
    const apiError = mapCompanyErrorToApiError(new CompanyError('COMPANY_FORBIDDEN'))
    expect(apiError.statusCode).toBe(403)
    expect(apiError.category).toBe('authorization')
  })
})
