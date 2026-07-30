import type {
  DeductionType,
  Inspection,
  InspectionSummary,
  InspectionSurface,
  MeasurementMode,
  MeasurementUnit,
  SurfaceDeduction,
} from '~/types/inspection'
import {
  addDecimal,
  isPositiveDecimal,
  isZeroDecimal,
  multiplyDecimal,
  subtractDecimal,
} from '~/lib/inspection/inspection.decimal'

export interface SurfaceMeasurementInput {
  measurementMode: MeasurementMode
  width?: string | null
  height?: string | null
  length?: string | null
  count?: number
  manualQuantity?: string | null
}

export interface DeductionMeasurementInput {
  width: string
  height: string
  count?: number
}

export function unitForMeasurementMode(mode: MeasurementMode): MeasurementUnit {
  switch (mode) {
    case 'RECTANGLE':
    case 'MANUAL_AREA':
      return 'M2'
    case 'LINEAR':
    case 'MANUAL_LENGTH':
      return 'M'
    case 'COUNT':
    case 'MANUAL_COUNT':
      return 'PIECE'
    default:
      return 'M2'
  }
}

export function isAreaBasedMode(mode: MeasurementMode): boolean {
  return mode === 'RECTANGLE' || mode === 'MANUAL_AREA'
}

export function computeDeductionQuantity(input: DeductionMeasurementInput): string {
  const count = input.count ?? 1
  if (count <= 0) {
    throw new Error('Count must be positive')
  }
  const area = multiplyDecimal(input.width, input.height)
  return multiplyDecimal(area, String(count))
}

export function computeGrossQuantity(input: SurfaceMeasurementInput): string {
  const count = input.count ?? 1
  if (count <= 0) {
    throw new Error('Count must be positive')
  }

  switch (input.measurementMode) {
    case 'RECTANGLE': {
      if (!input.width || !input.height) {
        throw new Error('Width and height required')
      }
      const area = multiplyDecimal(input.width, input.height)
      return multiplyDecimal(area, String(count))
    }
    case 'LINEAR': {
      if (!input.length) {
        throw new Error('Length required')
      }
      return multiplyDecimal(input.length, String(count))
    }
    case 'COUNT':
      return String(count)
    case 'MANUAL_AREA':
    case 'MANUAL_LENGTH':
    case 'MANUAL_COUNT': {
      if (!input.manualQuantity || isZeroDecimal(input.manualQuantity)) {
        throw new Error('Manual quantity required')
      }
      if (!isPositiveDecimal(input.manualQuantity)) {
        throw new Error('Manual quantity must be positive')
      }
      return input.manualQuantity
    }
    default:
      throw new Error('Unsupported measurement mode')
  }
}

export function computeSurfaceQuantities(
  input: SurfaceMeasurementInput,
  deductions: DeductionMeasurementInput[],
): { grossQuantity: string; deductionQuantity: string; netQuantity: string; unit: MeasurementUnit } {
  const grossQuantity = computeGrossQuantity(input)
  const unit = unitForMeasurementMode(input.measurementMode)

  let deductionQuantity = '0'
  if (isAreaBasedMode(input.measurementMode) && deductions.length > 0) {
    for (const deduction of deductions) {
      deductionQuantity = addDecimal(deductionQuantity, computeDeductionQuantity(deduction))
    }
  }

  const netQuantity = subtractDecimal(grossQuantity, deductionQuantity)
  if (!isPositiveDecimal(netQuantity) && !isZeroDecimal(netQuantity)) {
    throw new Error('Deductions exceed gross area')
  }

  return { grossQuantity, deductionQuantity, netQuantity, unit }
}

export function defaultDeductionLabel(type: DeductionType): string {
  switch (type) {
    case 'DOOR':
      return 'Deur'
    case 'WINDOW':
      return 'Raam'
    case 'OPENING':
      return 'Opening'
    case 'CUSTOM':
      return 'Aftrek'
    default:
      return 'Aftrek'
  }
}

export function computeInspectionTotals(surfaces: InspectionSurface[]): {
  M2: string
  M: string
  PIECE: string
} {
  let m2 = '0'
  let m = '0'
  let piece = '0'

  for (const surface of surfaces) {
    switch (surface.unit) {
      case 'M2':
        m2 = addDecimal(m2, surface.netQuantity)
        break
      case 'M':
        m = addDecimal(m, surface.netQuantity)
        break
      case 'PIECE':
        piece = addDecimal(piece, surface.netQuantity)
        break
    }
  }

  return { M2: m2, M: m, PIECE: piece }
}

export function flattenSurfaces(areas: { surfaces: InspectionSurface[] }[]): InspectionSurface[] {
  return areas.flatMap((area) => area.surfaces)
}

export function sumDeductionQuantities(deductions: SurfaceDeduction[]): string {
  return deductions.reduce((sum, d) => addDecimal(sum, d.quantity), '0')
}

export function buildInspectionSummary(inspection: Inspection): InspectionSummary {
  const surfaces = flattenSurfaces(inspection.areas)
  const totalsByUnit = computeInspectionTotals(surfaces)
  const totalsBySurfaceType: Record<string, string> = {}
  const substrateDistribution: Record<string, number> = {}
  let unknownSubstrateCount = 0
  let poorConditionCount = 0

  for (const surface of surfaces) {
    totalsBySurfaceType[surface.surfaceType] = addDecimal(
      totalsBySurfaceType[surface.surfaceType] ?? '0',
      surface.netQuantity,
    )
    substrateDistribution[surface.substrateType] =
      (substrateDistribution[surface.substrateType] ?? 0) + 1
    if (surface.substrateType === 'UNKNOWN') unknownSubstrateCount++
    if (['POOR', 'DAMAGED', 'CONTAMINATED'].includes(surface.condition)) {
      poorConditionCount++
    }
  }

  return {
    areaCount: inspection.areas.length,
    surfaceCount: surfaces.length,
    totalsByUnit: {
      M2: totalsByUnit.M2,
      M: totalsByUnit.M,
      PIECE: totalsByUnit.PIECE,
    },
    totalsBySurfaceType,
    substrateDistribution,
    unknownSubstrateCount,
    poorConditionCount,
    status: inspection.status,
    readyAt: inspection.readyAt,
    updatedAt: inspection.updatedAt,
  }
}
