import {
  computeDeductionQuantity,
  computeInspectionTotals,
  computeSurfaceQuantities,
  flattenSurfaces,
  isAreaBasedMode,
} from '~/lib/inspection/inspection.calculations'
import { InspectionError } from '~/lib/inspection/inspection.errors'
import { validateInspectionReady } from '~/lib/inspection/inspection.ready-validation'
import {
  canTransitionInspectionStatus,
  isInspectionEditable,
} from '~/lib/inspection/inspection.status-transitions'
import {
  defaultInspectionTitle,
  normalizeSurfaceForSave,
  validateInspectionListQuery,
} from '~/lib/inspection/inspection.validation'
import type {
  CreateInspectionAreaInput,
  CreateInspectionInput,
  CreateInspectionSurfaceInput,
  CreateSurfaceDeductionInput,
  Inspection,
  InspectionArea,
  InspectionListQuery,
  InspectionListResult,
  InspectionSurface,
  ReorderInput,
  SurfaceDeduction,
  UpdateInspectionAreaInput,
  UpdateInspectionInput,
  UpdateInspectionSurfaceInput,
  UpdateSurfaceDeductionInput,
} from '~/types/inspection'
import { toInspectionListResponse, toInspectionResponse } from '~/types/inspection'
import { getE2eMockProjectById } from './e2e-projects'

const e2eInspections = new Map<string, Inspection>()

function now(): Date {
  return new Date('2026-07-30T12:00:00.000Z')
}

function cloneInspection(inspection: Inspection): Inspection {
  return structuredClone(inspection)
}

function nextId(prefix: string, count: number): string {
  return `cl_e2e_${prefix}_${String(count).padStart(2, '0')}`
}

function seedE2eInspections(): void {
  if (e2eInspections.size > 0) {
    return
  }

  const timestamp = now()
  const inspection: Inspection = {
    id: 'cl_e2e_inspection01',
    companyId: 'e2e-company-id',
    projectId: 'cl_e2e_project_private01',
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
    areas: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  e2eInspections.set(inspection.id, inspection)
}

function getMutableInspection(id: string): Inspection | null {
  seedE2eInspections()
  const inspection = e2eInspections.get(id)
  return inspection ? cloneInspection(inspection) : null
}

function saveInspection(inspection: Inspection): Inspection {
  const saved = { ...inspection, updatedAt: now() }
  e2eInspections.set(saved.id, saved)
  return saved
}

function bumpVersion(inspection: Inspection): Inspection {
  return { ...inspection, version: inspection.version + 1 }
}

function assertEditable(inspection: Inspection): void {
  if (!isInspectionEditable(inspection.status, inspection.archivedAt)) {
    throw InspectionError.notEditable()
  }
}

function assertVersion(inspection: Inspection, expectedVersion: number): void {
  if (inspection.version !== expectedVersion) {
    throw InspectionError.versionConflict()
  }
}

function toListItem(inspection: Inspection) {
  const surfaces = flattenSurfaces(inspection.areas)
  const totals = computeInspectionTotals(surfaces)
  return {
    id: inspection.id,
    projectId: inspection.projectId,
    title: inspection.title,
    status: inspection.status,
    version: inspection.version,
    inspectorName: inspection.inspectorName,
    areaCount: inspection.areas.length,
    surfaceCount: surfaces.length,
    totalM2: totals.M2,
    totalM: totals.M,
    totalPieces: totals.PIECE,
    archivedAt: inspection.archivedAt,
    readyAt: inspection.readyAt,
    updatedAt: inspection.updatedAt,
    createdAt: inspection.createdAt,
  }
}

function filterInspections(projectId: string, query: InspectionListQuery): Inspection[] {
  seedE2eInspections()
  let items = [...e2eInspections.values()].filter((item) => item.projectId === projectId)

  if (query.archived === 'active') {
    items = items.filter((item) => !item.archivedAt)
  } else if (query.archived === 'archived') {
    items = items.filter((item) => item.archivedAt)
  }

  if (query.status) {
    items = items.filter((item) => item.status === query.status)
  }

  if (query.search) {
    const term = query.search.toLowerCase()
    items = items.filter((item) => item.title.toLowerCase().includes(term))
  }

  items.sort((a, b) => {
    if (query.sort === 'oldest') {
      return a.createdAt.getTime() - b.createdAt.getTime()
    }
    return b.createdAt.getTime() - a.createdAt.getTime()
  })

  return items
}

function paginate(items: Inspection[], query: InspectionListQuery): InspectionListResult {
  const page = query.page ?? 1
  const pageSize = query.pageSize ?? 20
  const total = items.length
  const start = (page - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize).map(toListItem),
    total,
    page,
    pageSize,
  }
}

function findArea(inspection: Inspection, areaId: string): InspectionArea {
  const area = inspection.areas.find((item) => item.id === areaId)
  if (!area) {
    throw InspectionError.areaNotFound()
  }
  return area
}

function findSurface(area: InspectionArea, surfaceId: string): InspectionSurface {
  const surface = area.surfaces.find((item) => item.id === surfaceId)
  if (!surface) {
    throw InspectionError.surfaceNotFound()
  }
  return surface
}

function recalculateSurface(surface: InspectionSurface): InspectionSurface {
  const quantities = computeSurfaceQuantities(
    {
      measurementMode: surface.measurementMode,
      width: surface.width,
      height: surface.height,
      length: surface.length,
      count: surface.count,
      manualQuantity: surface.manualQuantity,
    },
    isAreaBasedMode(surface.measurementMode)
      ? surface.deductions.map((deduction) => ({
          width: deduction.width,
          height: deduction.height,
          count: deduction.count,
        }))
      : [],
  )

  return {
    ...surface,
    unit: quantities.unit,
    grossQuantity: quantities.grossQuantity,
    deductionQuantity: quantities.deductionQuantity,
    netQuantity: quantities.netQuantity,
  }
}

function assertReorderIds(existingIds: string[], orderedIds: string[]): void {
  if (existingIds.length !== orderedIds.length) {
    throw InspectionError.validation('orderedIds must include all items exactly once')
  }
  const existing = new Set(existingIds)
  for (const id of orderedIds) {
    if (!existing.has(id)) {
      throw InspectionError.validation('orderedIds contains invalid id')
    }
  }
}

function mutateInspection(
  id: string,
  expectedVersion: number,
  options: { requireEditable?: boolean },
  mutate: (inspection: Inspection) => Inspection,
): Inspection {
  const inspection = getMutableInspection(id)
  if (!inspection) {
    throw InspectionError.notFound()
  }

  assertVersion(inspection, expectedVersion)
  if (options.requireEditable) {
    assertEditable(inspection)
  }

  const updated = bumpVersion(mutate(inspection))
  return saveInspection(updated)
}

export function parseE2eInspectionListQuery(query: Record<string, unknown>): InspectionListQuery {
  return validateInspectionListQuery(query)
}

export function getE2eMockInspectionListResponse(
  projectId: string,
  query: InspectionListQuery,
) {
  return toInspectionListResponse(paginate(filterInspections(projectId, query), query))
}

export function getE2eMockInspectionById(id: string) {
  const inspection = getMutableInspection(id)
  return inspection ? toInspectionResponse(inspection) : null
}

export function createE2eMockInspection(projectId: string, input: CreateInspectionInput) {
  seedE2eInspections()

  const project = getE2eMockProjectById(projectId)
  if (!project) {
    throw InspectionError.notFound('Project not found')
  }
  if (project.archivedAt) {
    throw InspectionError.projectArchived()
  }

  const existingCount = [...e2eInspections.values()].filter(
    (item) => item.projectId === projectId && !item.archivedAt,
  ).length
  const timestamp = now()
  const id = nextId('inspection', e2eInspections.size + 1)

  const inspection: Inspection = {
    id,
    companyId: 'e2e-company-id',
    projectId,
    title: input.title ?? defaultInspectionTitle(existingCount),
    status: 'DRAFT',
    version: 1,
    inspectionDate: input.inspectionDate ? new Date(input.inspectionDate) : null,
    inspectorName: input.inspectorName ?? null,
    generalNotes: input.generalNotes ?? null,
    accessNotes: input.accessNotes ?? null,
    customerPresent: input.customerPresent ?? null,
    archivedAt: null,
    readyAt: null,
    areas: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  saveInspection(inspection)
  return toInspectionResponse(inspection)
}

export function updateE2eMockInspection(
  id: string,
  expectedVersion: number,
  input: UpdateInspectionInput,
) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => ({
    ...inspection,
    title: input.title ?? inspection.title,
    inspectionDate:
      input.inspectionDate !== undefined
        ? input.inspectionDate
          ? new Date(input.inspectionDate)
          : null
        : inspection.inspectionDate,
    inspectorName: input.inspectorName !== undefined ? input.inspectorName : inspection.inspectorName,
    generalNotes: input.generalNotes !== undefined ? input.generalNotes : inspection.generalNotes,
    accessNotes: input.accessNotes !== undefined ? input.accessNotes : inspection.accessNotes,
    customerPresent:
      input.customerPresent !== undefined ? input.customerPresent : inspection.customerPresent,
  }))

  return toInspectionResponse(updated)
}

export function markE2eMockInspectionReady(id: string, expectedVersion: number) {
  const inspection = getMutableInspection(id)
  if (!inspection) {
    return null
  }

  if (!canTransitionInspectionStatus(inspection.status, 'READY')) {
    throw InspectionError.statusTransitionInvalid(
      `Cannot transition from ${inspection.status} to READY.`,
    )
  }
  validateInspectionReady(inspection)

  const updated = mutateInspection(id, expectedVersion, {}, (current) => ({
    ...current,
    status: 'READY',
    readyAt: now(),
  }))

  return toInspectionResponse(updated)
}

export function reopenE2eMockInspection(id: string, expectedVersion: number) {
  const inspection = getMutableInspection(id)
  if (!inspection) {
    return null
  }

  if (!canTransitionInspectionStatus(inspection.status, 'REOPENED')) {
    throw InspectionError.statusTransitionInvalid(
      `Cannot transition from ${inspection.status} to REOPENED.`,
    )
  }

  const updated = mutateInspection(id, expectedVersion, {}, (current) => ({
    ...current,
    status: 'REOPENED',
  }))

  return toInspectionResponse(updated)
}

export function archiveE2eMockInspection(id: string, expectedVersion: number) {
  const inspection = getMutableInspection(id)
  if (!inspection) {
    return null
  }
  if (inspection.archivedAt) {
    throw InspectionError.alreadyArchived()
  }

  const updated = mutateInspection(id, expectedVersion, {}, (current) => ({
    ...current,
    archivedAt: now(),
  }))

  return toInspectionResponse(updated)
}

export function restoreE2eMockInspection(id: string, expectedVersion: number) {
  const inspection = getMutableInspection(id)
  if (!inspection) {
    return null
  }
  if (!inspection.archivedAt) {
    throw InspectionError.notArchived()
  }

  const updated = mutateInspection(id, expectedVersion, {}, (current) => ({
    ...current,
    archivedAt: null,
  }))

  return toInspectionResponse(updated)
}

export function addE2eMockInspectionArea(
  id: string,
  expectedVersion: number,
  input: CreateInspectionAreaInput,
) {
  let areaCount = 0
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => {
    areaCount = inspection.areas.length
    const timestamp = now()
    const area: InspectionArea = {
      id: nextId('area', areaCount + 1),
      companyId: inspection.companyId,
      inspectionId: inspection.id,
      name: input.name,
      areaType: input.areaType,
      floorLevel: input.floorLevel ?? null,
      notes: input.notes ?? null,
      sequence: inspection.areas.length + 1,
      surfaces: [],
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    return { ...inspection, areas: [...inspection.areas, area] }
  })

  return toInspectionResponse(updated)
}

export function updateE2eMockInspectionArea(
  id: string,
  areaId: string,
  expectedVersion: number,
  input: UpdateInspectionAreaInput,
) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => ({
    ...inspection,
    areas: inspection.areas.map((area) =>
      area.id === areaId
        ? {
            ...area,
            name: input.name ?? area.name,
            areaType: input.areaType ?? area.areaType,
            floorLevel: input.floorLevel !== undefined ? input.floorLevel : area.floorLevel,
            notes: input.notes !== undefined ? input.notes : area.notes,
            updatedAt: now(),
          }
        : area,
    ),
  }))

  return toInspectionResponse(updated)
}

export function removeE2eMockInspectionArea(id: string, areaId: string, expectedVersion: number) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => ({
    ...inspection,
    areas: inspection.areas.filter((area) => area.id !== areaId),
  }))

  return toInspectionResponse(updated)
}

export function reorderE2eMockInspectionAreas(
  id: string,
  expectedVersion: number,
  input: ReorderInput,
) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => {
    assertReorderIds(
      inspection.areas.map((area) => area.id),
      input.orderedIds,
    )
    const byId = new Map(inspection.areas.map((area) => [area.id, area]))
    const areas = input.orderedIds.map((areaId, index) => ({
      ...byId.get(areaId)!,
      sequence: index + 1,
    }))
    return { ...inspection, areas }
  })

  return toInspectionResponse(updated)
}

export function addE2eMockInspectionSurface(
  id: string,
  areaId: string,
  expectedVersion: number,
  input: CreateInspectionSurfaceInput,
) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => {
    const area = findArea(inspection, areaId)
    const quantities = normalizeSurfaceForSave(input)
    const timestamp = now()
    const surface: InspectionSurface = recalculateSurface({
      id: nextId('surface', area.surfaces.length + 1),
      companyId: inspection.companyId,
      inspectionAreaId: areaId,
      name: input.name,
      surfaceType: input.surfaceType,
      substrateType: input.substrateType ?? 'UNKNOWN',
      condition: input.condition ?? 'UNKNOWN',
      intendedWork: input.intendedWork ?? [],
      measurementMode: input.measurementMode,
      width: input.width ?? null,
      height: input.height ?? null,
      length: input.length ?? null,
      count: input.count ?? 1,
      manualQuantity: input.manualQuantity ?? null,
      unit: quantities.unit,
      grossQuantity: quantities.grossQuantity,
      deductionQuantity: quantities.deductionQuantity,
      netQuantity: quantities.netQuantity,
      notes: input.notes ?? null,
      sequence: area.surfaces.length + 1,
      deductions: [],
      createdAt: timestamp,
      updatedAt: timestamp,
    })

    return {
      ...inspection,
      areas: inspection.areas.map((item) =>
        item.id === areaId ? { ...item, surfaces: [...item.surfaces, surface] } : item,
      ),
    }
  })

  return toInspectionResponse(updated)
}

export function updateE2eMockInspectionSurface(
  id: string,
  areaId: string,
  surfaceId: string,
  expectedVersion: number,
  input: UpdateInspectionSurfaceInput,
) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => ({
    ...inspection,
    areas: inspection.areas.map((area) => {
      if (area.id !== areaId) return area
      return {
        ...area,
        surfaces: area.surfaces.map((surface) => {
          if (surface.id !== surfaceId) return surface
          const merged = {
            ...surface,
            name: input.name ?? surface.name,
            surfaceType: input.surfaceType ?? surface.surfaceType,
            substrateType: input.substrateType ?? surface.substrateType,
            condition: input.condition ?? surface.condition,
            intendedWork: input.intendedWork ?? surface.intendedWork,
            measurementMode: input.measurementMode ?? surface.measurementMode,
            width: input.width !== undefined ? input.width : surface.width,
            height: input.height !== undefined ? input.height : surface.height,
            length: input.length !== undefined ? input.length : surface.length,
            count: input.count ?? surface.count,
            manualQuantity:
              input.manualQuantity !== undefined ? input.manualQuantity : surface.manualQuantity,
            notes: input.notes !== undefined ? input.notes : surface.notes,
            updatedAt: now(),
          }
          return recalculateSurface(merged)
        }),
      }
    }),
  }))

  return toInspectionResponse(updated)
}

export function removeE2eMockInspectionSurface(
  id: string,
  areaId: string,
  surfaceId: string,
  expectedVersion: number,
) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => ({
    ...inspection,
    areas: inspection.areas.map((area) =>
      area.id === areaId
        ? { ...area, surfaces: area.surfaces.filter((surface) => surface.id !== surfaceId) }
        : area,
    ),
  }))

  return toInspectionResponse(updated)
}

export function reorderE2eMockInspectionSurfaces(
  id: string,
  areaId: string,
  expectedVersion: number,
  input: ReorderInput,
) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => ({
    ...inspection,
    areas: inspection.areas.map((area) => {
      if (area.id !== areaId) return area
      assertReorderIds(
        area.surfaces.map((surface) => surface.id),
        input.orderedIds,
      )
      const byId = new Map(area.surfaces.map((surface) => [surface.id, surface]))
      const surfaces = input.orderedIds.map((surfaceId, index) => ({
        ...byId.get(surfaceId)!,
        sequence: index + 1,
      }))
      return { ...area, surfaces }
    }),
  }))

  return toInspectionResponse(updated)
}

export function addE2eMockSurfaceDeduction(
  id: string,
  surfaceId: string,
  expectedVersion: number,
  input: CreateSurfaceDeductionInput,
) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => ({
    ...inspection,
    areas: inspection.areas.map((area) => ({
      ...area,
      surfaces: area.surfaces.map((surface) => {
        if (surface.id !== surfaceId) return surface
        if (!isAreaBasedMode(surface.measurementMode)) {
          throw InspectionError.validation('Deductions are only allowed for area-based surfaces')
        }
        const count = input.count ?? 1
        const timestamp = now()
        const deduction: SurfaceDeduction = {
          id: nextId('deduction', surface.deductions.length + 1),
          companyId: inspection.companyId,
          inspectionSurfaceId: surfaceId,
          label: input.label,
          deductionType: input.deductionType,
          width: input.width,
          height: input.height,
          count,
          quantity: computeDeductionQuantity({ width: input.width, height: input.height, count }),
          sequence: surface.deductions.length + 1,
          createdAt: timestamp,
          updatedAt: timestamp,
        }
        return recalculateSurface({
          ...surface,
          deductions: [...surface.deductions, deduction],
        })
      }),
    })),
  }))

  return toInspectionResponse(updated)
}

export function updateE2eMockSurfaceDeduction(
  id: string,
  surfaceId: string,
  deductionId: string,
  expectedVersion: number,
  input: UpdateSurfaceDeductionInput,
) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => ({
    ...inspection,
    areas: inspection.areas.map((area) => ({
      ...area,
      surfaces: area.surfaces.map((surface) => {
        if (surface.id !== surfaceId) return surface
        const deductions = surface.deductions.map((deduction) => {
          if (deduction.id !== deductionId) return deduction
          const width = input.width ?? deduction.width
          const height = input.height ?? deduction.height
          const count = input.count ?? deduction.count
          return {
            ...deduction,
            label: input.label ?? deduction.label,
            deductionType: input.deductionType ?? deduction.deductionType,
            width,
            height,
            count,
            quantity: computeDeductionQuantity({ width, height, count }),
            updatedAt: now(),
          }
        })
        return recalculateSurface({ ...surface, deductions })
      }),
    })),
  }))

  return toInspectionResponse(updated)
}

export function removeE2eMockSurfaceDeduction(
  id: string,
  surfaceId: string,
  deductionId: string,
  expectedVersion: number,
) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => ({
    ...inspection,
    areas: inspection.areas.map((area) => ({
      ...area,
      surfaces: area.surfaces.map((surface) => {
        if (surface.id !== surfaceId) return surface
        return recalculateSurface({
          ...surface,
          deductions: surface.deductions.filter((deduction) => deduction.id !== deductionId),
        })
      }),
    })),
  }))

  return toInspectionResponse(updated)
}

export function reorderE2eMockSurfaceDeductions(
  id: string,
  surfaceId: string,
  expectedVersion: number,
  input: ReorderInput,
) {
  const updated = mutateInspection(id, expectedVersion, { requireEditable: true }, (inspection) => ({
    ...inspection,
    areas: inspection.areas.map((area) => ({
      ...area,
      surfaces: area.surfaces.map((surface) => {
        if (surface.id !== surfaceId) return surface
        assertReorderIds(
          surface.deductions.map((deduction) => deduction.id),
          input.orderedIds,
        )
        const byId = new Map(surface.deductions.map((deduction) => [deduction.id, deduction]))
        const deductions = input.orderedIds.map((deductionId, index) => ({
          ...byId.get(deductionId)!,
          sequence: index + 1,
        }))
        return { ...surface, deductions }
      }),
    })),
  }))

  return toInspectionResponse(updated)
}

export function resetE2eInspectionsForTests(): void {
  e2eInspections.clear()
}
