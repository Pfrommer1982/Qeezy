export const INSPECTION_ERROR_CODES = {
  NOT_FOUND: 'INSPECTION_NOT_FOUND',
  VALIDATION_ERROR: 'INSPECTION_VALIDATION_ERROR',
  PERMISSION_DENIED: 'INSPECTION_PERMISSION_DENIED',
  STATUS_TRANSITION_INVALID: 'INSPECTION_STATUS_TRANSITION_INVALID',
  NOT_EDITABLE: 'INSPECTION_NOT_EDITABLE',
  NOT_READY: 'INSPECTION_NOT_READY',
  ALREADY_ARCHIVED: 'INSPECTION_ALREADY_ARCHIVED',
  NOT_ARCHIVED: 'INSPECTION_NOT_ARCHIVED',
  PROJECT_ARCHIVED: 'INSPECTION_PROJECT_ARCHIVED',
  VERSION_CONFLICT: 'INSPECTION_VERSION_CONFLICT',
  READY_REQUIREMENTS_NOT_MET: 'INSPECTION_READY_REQUIREMENTS_NOT_MET',
  AREA_NOT_FOUND: 'INSPECTION_AREA_NOT_FOUND',
  SURFACE_NOT_FOUND: 'INSPECTION_SURFACE_NOT_FOUND',
  DEDUCTION_NOT_FOUND: 'INSPECTION_DEDUCTION_NOT_FOUND',
  DEDUCTION_EXCEEDS_GROSS: 'INSPECTION_DEDUCTION_EXCEEDS_GROSS',
  MEASUREMENT_INVALID: 'INSPECTION_MEASUREMENT_INVALID',
  CREATE_FAILED: 'INSPECTION_CREATE_FAILED',
  UPDATE_FAILED: 'INSPECTION_UPDATE_FAILED',
} as const

export type InspectionErrorCode =
  (typeof INSPECTION_ERROR_CODES)[keyof typeof INSPECTION_ERROR_CODES]

export interface InspectionValidationIssue {
  path: string
  message: string
}

export class InspectionError extends Error {
  readonly code: InspectionErrorCode
  readonly statusCode: number
  readonly issues?: InspectionValidationIssue[]

  constructor(
    code: InspectionErrorCode,
    message: string,
    statusCode = 400,
    issues?: InspectionValidationIssue[],
  ) {
    super(message)
    this.name = 'InspectionError'
    this.code = code
    this.statusCode = statusCode
    this.issues = issues
  }

  static notFound(message = 'Inspection not found'): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.NOT_FOUND, message, 404)
  }

  static areaNotFound(message = 'Inspection area not found'): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.AREA_NOT_FOUND, message, 404)
  }

  static surfaceNotFound(message = 'Inspection surface not found'): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.SURFACE_NOT_FOUND, message, 404)
  }

  static deductionNotFound(message = 'Surface deduction not found'): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.DEDUCTION_NOT_FOUND, message, 404)
  }

  static permissionDenied(message = 'Permission denied'): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.PERMISSION_DENIED, message, 403)
  }

  static notEditable(message = 'Inspection is not editable'): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.NOT_EDITABLE, message, 409)
  }

  static versionConflict(message = 'Inspection was updated by another session'): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.VERSION_CONFLICT, message, 409)
  }

  static statusTransitionInvalid(message: string): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.STATUS_TRANSITION_INVALID, message, 409)
  }

  static readyRequirementsNotMet(
    message: string,
    issues?: InspectionValidationIssue[],
  ): InspectionError {
    return new InspectionError(
      INSPECTION_ERROR_CODES.READY_REQUIREMENTS_NOT_MET,
      message,
      409,
      issues,
    )
  }

  static validation(message: string, issues?: InspectionValidationIssue[]): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.VALIDATION_ERROR, message, 400, issues)
  }

  static measurementInvalid(message: string): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.MEASUREMENT_INVALID, message, 400)
  }

  static deductionExceedsGross(message = 'Deductions exceed gross area'): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.DEDUCTION_EXCEEDS_GROSS, message, 409)
  }

  static projectArchived(message = 'Project is archived'): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.PROJECT_ARCHIVED, message, 409)
  }

  static alreadyArchived(message = 'Inspection is already archived'): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.ALREADY_ARCHIVED, message, 409)
  }

  static notArchived(message = 'Inspection is not archived'): InspectionError {
    return new InspectionError(INSPECTION_ERROR_CODES.NOT_ARCHIVED, message, 409)
  }
}
