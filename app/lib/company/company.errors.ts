export type CompanyErrorCode =
  | 'COMPANY_VALIDATION_ERROR'
  | 'COMPANY_ALREADY_EXISTS'
  | 'COMPANY_NOT_FOUND'
  | 'COMPANY_FORBIDDEN'
  | 'COMPANY_SLUG_UNAVAILABLE'
  | 'COMPANY_DATABASE_UNAVAILABLE'

const COMPANY_ERROR_MESSAGES: Record<CompanyErrorCode, string> = {
  COMPANY_VALIDATION_ERROR: 'Company input is invalid.',
  COMPANY_ALREADY_EXISTS: 'This user already belongs to a company.',
  COMPANY_NOT_FOUND: 'Company not found.',
  COMPANY_FORBIDDEN: 'You do not have permission to access this company.',
  COMPANY_SLUG_UNAVAILABLE: 'Unable to generate a unique company slug.',
  COMPANY_DATABASE_UNAVAILABLE: 'Company services are unavailable.',
}

export class CompanyError extends Error {
  readonly code: CompanyErrorCode

  constructor(code: CompanyErrorCode, message?: string) {
    super(message ?? COMPANY_ERROR_MESSAGES[code])
    this.name = 'CompanyError'
    this.code = code
  }
}
