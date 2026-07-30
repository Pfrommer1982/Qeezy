import { InspectionError, type InspectionValidationIssue } from '~/lib/inspection/inspection.errors'
import { computeGrossQuantity, isAreaBasedMode } from '~/lib/inspection/inspection.calculations'
import { isPositiveDecimal, isZeroDecimal } from '~/lib/inspection/inspection.decimal'
import type { Inspection } from '~/types/inspection'

export function validateInspectionReady(inspection: Inspection): void {
  const issues: InspectionValidationIssue[] = []

  if (inspection.areas.length === 0) {
    issues.push({ path: 'areas', message: 'Minimaal één ruimte of werkgebied is vereist' })
  }

  let hasSurface = false

  for (const area of inspection.areas) {
    if (area.surfaces.length === 0) {
      issues.push({
        path: `areas.${area.id}`,
        message: `Ruimte "${area.name}" heeft geen oppervlakken`,
      })
      continue
    }

    for (const surface of area.surfaces) {
      hasSurface = true

      if (!surface.surfaceType) {
        issues.push({
          path: `areas.${area.id}.surfaces.${surface.id}.surfaceType`,
          message: `Oppervlak "${surface.name}" mist een type`,
        })
      }

      if (!surface.intendedWork || surface.intendedWork.length === 0) {
        issues.push({
          path: `areas.${area.id}.surfaces.${surface.id}.intendedWork`,
          message: `Oppervlak "${surface.name}" mist werkzaamheden`,
        })
      }

      try {
        const gross = computeGrossQuantity({
          measurementMode: surface.measurementMode,
          width: surface.width,
          height: surface.height,
          length: surface.length,
          count: surface.count,
          manualQuantity: surface.manualQuantity,
        })
        if (!isPositiveDecimal(gross) && !isZeroDecimal(gross)) {
          issues.push({
            path: `areas.${area.id}.surfaces.${surface.id}.measurement`,
            message: `Oppervlak "${surface.name}" heeft ongeldige afmetingen`,
          })
        }
      } catch {
        issues.push({
          path: `areas.${area.id}.surfaces.${surface.id}.measurement`,
          message: `Oppervlak "${surface.name}" heeft onvolledige afmetingen`,
        })
      }

      if (isAreaBasedMode(surface.measurementMode)) {
        if (!isPositiveDecimal(surface.netQuantity) && !isZeroDecimal(surface.netQuantity)) {
          issues.push({
            path: `areas.${area.id}.surfaces.${surface.id}.deductions`,
            message: `Aftrek op "${surface.name}" overschrijdt bruto oppervlak`,
          })
        }
      }
    }
  }

  if (!hasSurface && inspection.areas.length > 0) {
    issues.push({ path: 'surfaces', message: 'Minimaal één oppervlak is vereist' })
  }

  if (issues.length > 0) {
    throw InspectionError.readyRequirementsNotMet(
      'De werkopname voldoet nog niet aan de vereisten om gereed te markeren',
      issues,
    )
  }
}
