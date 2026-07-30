export type ProjectErrorCode =
  | 'PROJECT_NOT_FOUND'
  | 'PROJECT_VALIDATION_ERROR'
  | 'PROJECT_PERMISSION_DENIED'
  | 'PROJECT_STATUS_TRANSITION_INVALID'
  | 'PROJECT_ALREADY_ARCHIVED'
  | 'PROJECT_NOT_ARCHIVED'
  | 'PROJECT_CUSTOMER_ARCHIVED'
  | 'PROJECT_CUSTOMER_NOT_FOUND'
  | 'PROJECT_CREATE_FAILED'
  | 'PROJECT_UPDATE_FAILED'
  | 'PROJECT_REFERENCE_GENERATION_FAILED'
  | 'PROJECT_DATABASE_UNAVAILABLE'

export class ProjectError extends Error {
  readonly code: ProjectErrorCode

  constructor(code: ProjectErrorCode, message: string) {
    super(message)
    this.name = 'ProjectError'
    this.code = code
  }
}
