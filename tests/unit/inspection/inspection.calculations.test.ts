import { describe, expect, it } from 'vitest'
import {
  buildInspectionSummary,
  computeDeductionQuantity,
  computeGrossQuantity,
  computeInspectionTotals,
  computeSurfaceQuantities,
  defaultDeductionLabel,
  flattenSurfaces,
  sumDeductionQuantities,
  unitForMeasurementMode,
} from '../../../app/lib/inspection/inspection.calculations'
import type { Inspection, InspectionSurface } from '../../../app/types/inspection'

function surface(overrides: Partial<InspectionSurface> = {}): InspectionSurface {
  return {
    id: 'surface-1',
    companyId: 'company-1',
    inspectionAreaId: 'area-1',
    name: 'Test surface',
    surfaceType: 'WALL',
    substrateType: 'PLASTER',
    condition: 'GOOD',
    intendedWork: ['PRIME'],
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

describe('inspection calculations', () => {
  it('computes rectangle gross quantity', () => {
    expect(
      computeGrossQuantity({
        measurementMode: 'RECTANGLE',
        width: '4',
        height: '2.5',
        count: 1,
      }),
    ).toBe('10')
  })

  it('computes linear gross quantity', () => {
    expect(
      computeGrossQuantity({
        measurementMode: 'LINEAR',
        length: '3.5',
        count: 2,
      }),
    ).toBe('7')
  })

  it('computes count mode gross quantity', () => {
    expect(
      computeGrossQuantity({
        measurementMode: 'COUNT',
        count: 4,
      }),
    ).toBe('4')
  })

  it('computes manual area gross quantity', () => {
    expect(
      computeGrossQuantity({
        measurementMode: 'MANUAL_AREA',
        manualQuantity: '12.5',
      }),
    ).toBe('12.5')
  })

  it('computes deduction quantity from width, height, and count', () => {
    expect(
      computeDeductionQuantity({
        width: '0.9',
        height: '2.1',
        count: 1,
      }),
    ).toBe('1.89')
  })

  it('computes net surface quantity after deductions', () => {
    const result = computeSurfaceQuantities(
      {
        measurementMode: 'RECTANGLE',
        width: '4',
        height: '2.5',
        count: 1,
      },
      [{ width: '0.9', height: '2.1', count: 1 }],
    )

    expect(result.grossQuantity).toBe('10')
    expect(result.deductionQuantity).toBe('1.89')
    expect(result.netQuantity).toBe('8.11')
    expect(result.unit).toBe('M2')
  })

  it('rejects deductions that exceed gross area', () => {
    expect(() =>
      computeSurfaceQuantities(
        {
          measurementMode: 'RECTANGLE',
          width: '2',
          height: '2',
          count: 1,
        },
        [{ width: '3', height: '2', count: 1 }],
      ),
    ).toThrow('Deductions exceed gross area')
  })

  it('maps measurement modes to units', () => {
    expect(unitForMeasurementMode('RECTANGLE')).toBe('M2')
    expect(unitForMeasurementMode('LINEAR')).toBe('M')
    expect(unitForMeasurementMode('COUNT')).toBe('PIECE')
  })

  it('totals surfaces by unit', () => {
    const totals = computeInspectionTotals([
      surface({ unit: 'M2', netQuantity: '8.11' }),
      surface({ id: 'surface-2', unit: 'M2', netQuantity: '12' }),
      surface({ id: 'surface-3', unit: 'M', netQuantity: '5.5', measurementMode: 'LINEAR' }),
    ])

    expect(totals.M2).toBe('20.11')
    expect(totals.M).toBe('5.5')
    expect(totals.PIECE).toBe('0')
  })

  it('builds inspection summary with substrate and condition stats', () => {
    const inspection: Inspection = {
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
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-02'),
      areas: [
        {
          id: 'area-1',
          companyId: 'company-1',
          inspectionId: 'inspection-1',
          name: 'Woonkamer',
          areaType: 'ROOM',
          floorLevel: null,
          sequence: 1,
          notes: null,
          createdAt: new Date('2026-01-01'),
          updatedAt: new Date('2026-01-01'),
          surfaces: [
            surface(),
            surface({
              id: 'surface-2',
              surfaceType: 'CEILING',
              substrateType: 'UNKNOWN',
              condition: 'POOR',
              netQuantity: '12',
              sequence: 2,
            }),
          ],
        },
      ],
    }

    const summary = buildInspectionSummary(inspection)

    expect(summary.areaCount).toBe(1)
    expect(summary.surfaceCount).toBe(2)
    expect(summary.totalsByUnit.M2).toBe('22')
    expect(summary.totalsBySurfaceType.WALL).toBe('10')
    expect(summary.totalsBySurfaceType.CEILING).toBe('12')
    expect(summary.unknownSubstrateCount).toBe(1)
    expect(summary.poorConditionCount).toBe(1)
    expect(summary.status).toBe('DRAFT')
  })

  it('flattens surfaces across areas and sums deduction quantities', () => {
    const wall = surface({
      deductions: [
        {
          id: 'deduction-1',
          companyId: 'company-1',
          inspectionSurfaceId: 'surface-1',
          label: 'Deur',
          deductionType: 'DOOR',
          width: '0.9',
          height: '2.1',
          count: 1,
          quantity: '1.89',
          sequence: 1,
          createdAt: new Date('2026-01-01'),
          updatedAt: new Date('2026-01-01'),
        },
      ],
    })

    const flattened = flattenSurfaces([{ surfaces: [wall] }])
    expect(flattened).toHaveLength(1)
    expect(sumDeductionQuantities(wall.deductions)).toBe('1.89')
  })

  it('returns default deduction labels in Dutch', () => {
    expect(defaultDeductionLabel('DOOR')).toBe('Deur')
    expect(defaultDeductionLabel('WINDOW')).toBe('Raam')
    expect(defaultDeductionLabel('CUSTOM')).toBe('Aftrek')
  })
})
