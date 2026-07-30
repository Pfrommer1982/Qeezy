import { describe, expect, it } from 'vitest'
import { mapCustomerErrorToApiError } from '../../../server/utils/customer-route-error-map'
import { CustomerError } from '../../../app/lib/customer/customer.errors'

describe('customer API errors', () => {
  it('maps validation errors to HTTP 400', () => {
    const apiError = mapCustomerErrorToApiError(new CustomerError('CUSTOMER_VALIDATION_ERROR'))
    expect(apiError.statusCode).toBe(400)
    expect(apiError.category).toBe('validation')
  })

  it('maps not found errors to HTTP 404', () => {
    const apiError = mapCustomerErrorToApiError(new CustomerError('CUSTOMER_NOT_FOUND'))
    expect(apiError.statusCode).toBe(404)
  })
})
