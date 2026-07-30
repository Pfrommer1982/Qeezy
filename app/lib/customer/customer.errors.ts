export type CustomerErrorCode =
  | 'CUSTOMER_VALIDATION_ERROR'
  | 'CUSTOMER_NOT_FOUND'
  | 'CUSTOMER_ALREADY_ARCHIVED'
  | 'CUSTOMER_NOT_ARCHIVED'
  | 'CUSTOMER_CREATE_FAILED'
  | 'CUSTOMER_UPDATE_FAILED'
  | 'CUSTOMER_DATABASE_UNAVAILABLE'

const CUSTOMER_ERROR_MESSAGES: Record<CustomerErrorCode, string> = {
  CUSTOMER_VALIDATION_ERROR: 'Customer input is invalid.',
  CUSTOMER_NOT_FOUND: 'Customer not found.',
  CUSTOMER_ALREADY_ARCHIVED: 'Customer is already archived.',
  CUSTOMER_NOT_ARCHIVED: 'Customer is not archived.',
  CUSTOMER_CREATE_FAILED: 'Unable to create customer.',
  CUSTOMER_UPDATE_FAILED: 'Unable to update customer.',
  CUSTOMER_DATABASE_UNAVAILABLE: 'Customer services are unavailable.',
}

export class CustomerError extends Error {
  readonly code: CustomerErrorCode

  constructor(code: CustomerErrorCode, message?: string) {
    super(message ?? CUSTOMER_ERROR_MESSAGES[code])
    this.name = 'CustomerError'
    this.code = code
  }
}
