import { describe, expect, it } from 'vitest'
import { InspectionError } from '../../../app/lib/inspection/inspection.errors'
import { validateInspectionReady } from '../../../app/lib/inspection/inspection.ready-validation'
import type { Inspection, InspectionArea, InspectionSurface } from '../../../app/types/inspection'

function surface(overrides: Partial<InspectionSurface> = {}): InspectionSurface {
  return {
    id: 'surface-1',
    companyId: 'company-1',
    inspectionAreaId: 'area-1',
    name: 'Achtergevel',
    surfaceType: 'WALL',
    substrateType: 'PLASTER',
    condition: 'GOOD',
    intendedWork: ['PRIME', 'APPLY_FINISH_COAT'],
    measurementMode: 'RECTANGLE',
    width: '4',
    height: '2.5',
    length: null,
    count: 1,
    manualQuantity: null,
    unit: 'M2',
    grossQuantity: '10',
    deductionQuantity: '0',
    netQuantity: '10',
    notes: null,
    sequence: 1,
    deductions: [],
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    ...overrides,
  }
}

function area(overrides: Partial<InspectionArea> = {}): InspectionArea {
  return {
    id: 'area-1',
    companyId: 'company-1',
    inspectionId: 'inspection-1',
    name: 'Woonkamer',
    areaType: 'ROOM',
    floorLevel: null,
    sequence: 1,
    notes: null,
    surfaces: [surface()],
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    ...overrides,
  }
}

function inspection(overrides: Partial<Inspection> = {}): Inspection {
  return {
    id: 'inspection-1',
    companyId: 'company-1',
    projectId: 'project-1',
    title: 'Werkopname',
    status: 'DRAFT',
    version: 1,
    inspectionDate: null,
    inspectorName: null,
    generalNotes: null,
    accessNotes: null,
    customerPresent: null,
    archivedAt: null,
    readyAt: null,
    areas: [area()],
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    ...overrides,
  }
}

describe('validateInspectionReady', () => {
  it('accepts a complete inspection', () => {
    expect(() => validateInspectionReady(inspection())).not.toThrow()
  })

  it('rejects inspections without areas', () => {
    expect(() => validateInspectionReady(inspection({ areas: [] }))).toThrow(InspectionError)
    try {
      validateInspectionReady(inspection({ areas: [] }))
    } catch (error) {
      expect((error as InspectionError).code).toBe('INSPECTION_READY_REQUIREMENTS_NOT_MET')
      expect((error as InspectionError).issues?.some((issue) => issue.path === 'areas')).toBe(true)
    }
  })

  it('rejects areas without surfaces', () => {
    expect(() => validateInspectionReady(inspection({ areas: [area({ surfaces: [] })] }))).toThrow(
      InspectionError,
    )
  })

  it('rejects surfaces without intended work', () => {
    expect(() =>
      validateInspectionReady(
        inspection({
          areas: [area({ surfaces: [surface({ intendedWork: [] })] })],
        }),
      ),
    ).toThrow(InspectionError)
  })

  it('rejects surfaces with incomplete measurements', () => {
    expect(() =>
      validateInspectionReady(
        inspection({
          areas: [
            area({
              surfaces: [
                surface({
                  width: null,
                  height: null,
                  grossQuantity: '0',
                  netQuantity: '0',
                }),
              ],
            }),
          ],
        }),
      ),
    ).toThrow(InspectionError)
  })

  it('rejects surfaces where deductions exceed gross area', () => {
    expect(() =>
      validateInspectionReady(
        inspection({
          areas: [
            area({
              surfaces: [
                surface({
                  grossQuantity: '10',
                  deductionQuantity: '12',
                  netQuantity: '-2',
                }),
              ],
            }),
          ],
        }),
      ),
    ).toThrow(InspectionError)
  })
})
