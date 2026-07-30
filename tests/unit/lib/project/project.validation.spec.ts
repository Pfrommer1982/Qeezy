import { describe, expect, it } from 'vitest'
import {
  formatProjectReference,
  validateCreateProjectInput,
  validateProjectId,
  validateProjectStatus,
  validateUpdateProjectInput,
} from '../../../../app/lib/project/project.validation'
import { ProjectError } from '../../../../app/lib/project/project.errors'

describe('project validation', () => {
  it('accepts valid create input', () => {
    const input = validateCreateProjectInput({
      customerId: 'demo_customer_private01',
      title: 'Schilderwerk',
      siteCountry: 'NL',
    })

    expect(input.title).toBe('Schilderwerk')
    expect(input.siteCountry).toBe('NL')
  })

  it('rejects missing title', () => {
    expect(() =>
      validateCreateProjectInput({
        customerId: 'demo_customer_private01',
        title: '   ',
        siteCountry: 'NL',
      }),
    ).toThrow(ProjectError)
  })

  it('rejects reference injection on create', () => {
    expect(() =>
      validateCreateProjectInput({
        customerId: 'demo_customer_private01',
        title: 'Test',
        reference: 'PRJ-2026-999999',
        siteCountry: 'NL',
      }),
    ).toThrow(ProjectError)
  })

  it('rejects customerId change on update', () => {
    expect(() =>
      validateUpdateProjectInput({
        customerId: 'other_customer',
        title: 'Updated',
      }),
    ).toThrow(ProjectError)
  })

  it('validates project id format', () => {
    expect(validateProjectId('demo_project_qeezy_dev01')).toBe('demo_project_qeezy_dev01')
    expect(() => validateProjectId('bad id')).toThrow(ProjectError)
  })

  it('validates status values', () => {
    expect(validateProjectStatus('QUOTED')).toBe('QUOTED')
    expect(() => validateProjectStatus('INVALID')).toThrow(ProjectError)
  })

  it('formats project reference', () => {
    expect(formatProjectReference(2026, 1)).toBe('PRJ-2026-000001')
    expect(formatProjectReference(2026, 42)).toBe('PRJ-2026-000042')
  })
})
