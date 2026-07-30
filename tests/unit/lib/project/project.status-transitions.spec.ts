import { describe, expect, it } from 'vitest'
import {
  canTransitionProjectStatus,
  getAllowedNextStatuses,
  isPreSalesStatus,
} from '../../../../app/lib/project/project.status-transitions'

describe('project status transitions', () => {
  it('allows draft to intake', () => {
    expect(canTransitionProjectStatus('DRAFT', 'INTAKE')).toBe(true)
  })

  it('rejects draft to won', () => {
    expect(canTransitionProjectStatus('DRAFT', 'WON')).toBe(false)
  })

  it('allows quoted to won or lost', () => {
    expect(canTransitionProjectStatus('QUOTED', 'WON')).toBe(true)
    expect(canTransitionProjectStatus('QUOTED', 'LOST')).toBe(true)
  })

  it('treats same status as allowed', () => {
    expect(canTransitionProjectStatus('DRAFT', 'DRAFT')).toBe(true)
  })

  it('returns allowed next statuses for draft', () => {
    expect(getAllowedNextStatuses('DRAFT')).toEqual(['INTAKE', 'CANCELLED'])
  })

  it('identifies pre-sales statuses', () => {
    expect(isPreSalesStatus('QUOTED')).toBe(true)
    expect(isPreSalesStatus('WON')).toBe(false)
  })
})
