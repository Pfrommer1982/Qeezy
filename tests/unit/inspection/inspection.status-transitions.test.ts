import { describe, expect, it } from 'vitest'
import {
  canTransitionInspectionStatus,
  isInspectionEditable,
  isInspectionReadOnly,
} from '../../../app/lib/inspection/inspection.status-transitions'

describe('inspection status transitions', () => {
  it('allows draft to ready', () => {
    expect(canTransitionInspectionStatus('DRAFT', 'READY')).toBe(true)
  })

  it('allows ready to reopened', () => {
    expect(canTransitionInspectionStatus('READY', 'REOPENED')).toBe(true)
  })

  it('allows reopened to ready', () => {
    expect(canTransitionInspectionStatus('REOPENED', 'READY')).toBe(true)
  })

  it('rejects draft to reopened', () => {
    expect(canTransitionInspectionStatus('DRAFT', 'REOPENED')).toBe(false)
  })

  it('rejects ready to draft', () => {
    expect(canTransitionInspectionStatus('READY', 'DRAFT')).toBe(false)
  })

  it('treats draft and reopened as editable when not archived', () => {
    expect(isInspectionEditable('DRAFT', null)).toBe(true)
    expect(isInspectionEditable('REOPENED', null)).toBe(true)
    expect(isInspectionEditable('READY', null)).toBe(false)
  })

  it('treats archived inspections as read-only regardless of status', () => {
    const archivedAt = new Date('2026-01-01')
    expect(isInspectionEditable('DRAFT', archivedAt)).toBe(false)
    expect(isInspectionEditable('REOPENED', archivedAt)).toBe(false)
    expect(isInspectionReadOnly('DRAFT', archivedAt)).toBe(true)
  })
})
