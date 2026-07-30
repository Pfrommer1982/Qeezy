import type { InspectionStatus } from '~/types/inspection'

const ALLOWED_TRANSITIONS: Record<InspectionStatus, InspectionStatus[]> = {
  DRAFT: ['READY'],
  READY: ['REOPENED'],
  REOPENED: ['READY'],
}

export function canTransitionInspectionStatus(
  from: InspectionStatus,
  to: InspectionStatus,
): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false
}

export function isInspectionEditable(status: InspectionStatus, archivedAt: Date | null): boolean {
  if (archivedAt) return false
  return status === 'DRAFT' || status === 'REOPENED'
}

export function isInspectionReadOnly(status: InspectionStatus, archivedAt: Date | null): boolean {
  return !isInspectionEditable(status, archivedAt)
}
