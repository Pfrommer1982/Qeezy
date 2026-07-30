import type { ProjectStatus } from '~/types/project'

/** Statuses an ESTIMATOR may set via project:change_status */
export const PRE_SALES_STATUSES = new Set<ProjectStatus>([
  'DRAFT',
  'INTAKE',
  'INSPECTION_PENDING',
  'READY_FOR_ESTIMATE',
  'QUOTED',
])

export const TERMINAL_STATUSES = new Set<ProjectStatus>(['COMPLETED', 'LOST'])

const ALLOWED_TRANSITIONS: Readonly<Record<ProjectStatus, readonly ProjectStatus[]>> = {
  DRAFT: ['INTAKE', 'CANCELLED'],
  INTAKE: ['INSPECTION_PENDING', 'DRAFT', 'CANCELLED'],
  INSPECTION_PENDING: ['READY_FOR_ESTIMATE', 'INTAKE', 'CANCELLED'],
  READY_FOR_ESTIMATE: ['QUOTED', 'INSPECTION_PENDING', 'CANCELLED'],
  QUOTED: ['WON', 'LOST', 'READY_FOR_ESTIMATE', 'CANCELLED'],
  WON: ['COMPLETED', 'CANCELLED'],
  LOST: [],
  COMPLETED: [],
  CANCELLED: ['DRAFT'],
}

export function canTransitionProjectStatus(from: ProjectStatus, to: ProjectStatus): boolean {
  if (from === to) {
    return true
  }
  return ALLOWED_TRANSITIONS[from].includes(to)
}

export function assertProjectStatusTransition(from: ProjectStatus, to: ProjectStatus): void {
  if (!canTransitionProjectStatus(from, to)) {
    throw new Error(`Invalid status transition from ${from} to ${to}`)
  }
}

export function isPreSalesStatus(status: ProjectStatus): boolean {
  return PRE_SALES_STATUSES.has(status)
}

export function canEstimatorSetStatus(status: ProjectStatus): boolean {
  return PRE_SALES_STATUSES.has(status)
}

export function getAllowedNextStatuses(from: ProjectStatus): ProjectStatus[] {
  return [...ALLOWED_TRANSITIONS[from]]
}
