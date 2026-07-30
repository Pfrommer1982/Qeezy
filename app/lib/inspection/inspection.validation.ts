import { InspectionError } from '~/lib/inspection/inspection.errors'
import {
  computeGrossQuantity,
  computeSurfaceQuantities,
  isAreaBasedMode,
  unitForMeasurementMode,
} from '~/lib/inspection/inspection.calculations'
import { MAX_COUNT, MAX_DIMENSION, normalizeDecimalInput } from '~/lib/inspection/inspection.decimal'
import type {
  CreateInspectionAreaInput,
  CreateInspectionInput,
  CreateInspectionSurfaceInput,
  CreateSurfaceDeductionInput,
  DeductionType,
  InspectionAreaType,
  InspectionListQuery,
  InspectionSort,
  InspectionStatus,
  IntendedWork,
  MeasurementMode,
  ReorderInput,
  SubstrateType,
  SurfaceCondition,
  SurfaceType,
  UpdateInspectionAreaInput,
  UpdateInspectionInput,
  UpdateInspectionSurfaceInput,
  UpdateSurfaceDeductionInput,
  VersionedMutation,
} from '~/types/inspection'

const INSPECTION_ID_PATTERN = /^[a-z0-9_]{8,64}$/i
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const FIELD_MAX_LENGTHS = {
  title: 200,
  inspectorName: 200,
  generalNotes: 5000,
  accessNotes: 5000,
  areaName: 200,
  areaNotes: 2000,
  floorLevel: 50,
  surfaceName: 200,
  surfaceNotes: 2000,
  deductionLabel: 200,
  search: 200,
} as const

export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 100

const INSPECTION_STATUSES = new Set<InspectionStatus>(['DRAFT', 'READY', 'REOPENED'])
const AREA_TYPES = new Set<InspectionAreaType>([
  'ROOM',
  'HALL',
  'STAIRCASE',
  'EXTERIOR',
  'FACADE',
  'CEILING_ZONE',
  'OTHER',
])
const SURFACE_TYPES = new Set<SurfaceType>([
  'WALL',
  'CEILING',
  'FLOOR',
  'DOOR',
  'WINDOW_FRAME',
  'WINDOW',
  'SKIRTING_BOARD',
  'RADIATOR',
  'STAIR',
  'FACADE',
  'WOODWORK',
  'OTHER',
])
const SUBSTRATE_TYPES = new Set<SubstrateType>([
  'PLASTER',
  'PLASTERBOARD',
  'CONCRETE',
  'BRICK',
  'WOOD',
  'METAL',
  'PLASTIC',
  'EXISTING_PAINT',
  'WALLPAPER',
  'GLASS',
  'UNKNOWN',
  'OTHER',
])
const CONDITIONS = new Set<SurfaceCondition>([
  'GOOD',
  'FAIR',
  'POOR',
  'DAMAGED',
  'CONTAMINATED',
  'MOISTURE_SUSPECTED',
  'UNKNOWN',
])
const INTENDED_WORK_VALUES = new Set<IntendedWork>([
  'CLEAN',
  'DEGREASE',
  'SAND',
  'SCRAPE',
  'REPAIR',
  'FILL',
  'PRIME',
  'APPLY_BASE_COAT',
  'APPLY_FINISH_COAT',
  'REMOVE_WALLPAPER',
  'APPLY_WALLPAPER',
  'SEAL',
  'CAULK',
  'PROTECT',
  'OTHER',
])
const MEASUREMENT_MODES = new Set<MeasurementMode>([
  'RECTANGLE',
  'LINEAR',
  'COUNT',
  'MANUAL_AREA',
  'MANUAL_LENGTH',
  'MANUAL_COUNT',
])
const DEDUCTION_TYPES = new Set<DeductionType>(['DOOR', 'WINDOW', 'OPENING', 'CUSTOM'])

const FORBIDDEN_INSPECTION_FIELDS = new Set([
  'id',
  'companyId',
  'projectId',
  'status',
  'version',
  'archivedAt',
  'readyAt',
  'createdAt',
  'updatedAt',
])

function containsControlCharacters(value: string): boolean {
  for (const char of value) {
    const code = char.charCodeAt(0)
    if (code <= 8 || code === 11 || code === 12 || (code >= 14 && code <= 31) || code === 127) {
      return true
    }
  }
  return false
}

function trimOptional(value: unknown): string | null | undefined {
  if (value === undefined) return undefined
  if (value === null) return null
  if (typeof value !== 'string') {
    throw InspectionError.validation('Expected string')
  }
  const trimmed = value.trim()
  return trimmed.length === 0 ? null : trimmed
}

function requireString(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== 'string') {
    throw InspectionError.validation(`${field} is required`)
  }
  const trimmed = value.trim()
  if (!trimmed) {
    throw InspectionError.validation(`${field} is required`)
  }
  if (trimmed.length > maxLength) {
    throw InspectionError.validation(`${field} exceeds maximum length`)
  }
  if (containsControlCharacters(trimmed)) {
    throw InspectionError.validation(`${field} contains invalid characters`)
  }
  return trimmed
}

function optionalString(value: unknown, field: string, maxLength: number): string | null | undefined {
  if (value === undefined) return undefined
  if (value === null) return null
  const trimmed = requireString(value, field, maxLength)
  return trimmed
}

function parsePositiveInt(value: unknown, field: string, max = MAX_COUNT): number {
  if (typeof value !== 'number' && typeof value !== 'string') {
    throw InspectionError.validation(`${field} must be a number`)
  }
  const num = typeof value === 'number' ? value : Number.parseInt(String(value), 10)
  if (!Number.isInteger(num) || num <= 0 || num > max) {
    throw InspectionError.validation(`${field} must be between 1 and ${max}`)
  }
  return num
}

function parseDecimalField(value: unknown, field: string, required = false): string | null | undefined {
  if (value === undefined) return undefined
  if (value === null) return required ? null : null
  try {
    const normalized = normalizeDecimalInput(String(value))
    if (compareToMax(normalized, MAX_DIMENSION) > 0) {
      throw InspectionError.validation(`${field} exceeds maximum`)
    }
    return normalized
  } catch {
    throw InspectionError.validation(`${field} is invalid`)
  }
}

function compareToMax(value: string, max: string): number {
  const [aWhole, aFrac = ''] = value.split('.')
  const [bWhole, bFrac = ''] = max.split('.')
  if (BigInt(aWhole) !== BigInt(bWhole)) {
    return BigInt(aWhole) > BigInt(bWhole) ? 1 : -1
  }
  const aP = (aFrac + '000').slice(0, 3)
  const bP = (bFrac + '000').slice(0, 3)
  if (BigInt(aP) === BigInt(bP)) return 0
  return BigInt(aP) > BigInt(bP) ? 1 : -1
}

function parseEnum<T extends string>(value: unknown, field: string, allowed: Set<T>): T {
  if (typeof value !== 'string' || !allowed.has(value as T)) {
    throw InspectionError.validation(`${field} is invalid`)
  }
  return value as T
}

function rejectForbiddenFields(body: Record<string, unknown>, forbidden: Set<string>): void {
  for (const key of Object.keys(body)) {
    if (forbidden.has(key)) {
      throw InspectionError.validation(`Field ${key} is not allowed`)
    }
  }
}

function parseIntendedWork(value: unknown): IntendedWork[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) {
    throw InspectionError.validation('intendedWork must be an array')
  }
  const seen = new Set<IntendedWork>()
  const result: IntendedWork[] = []
  for (const item of value) {
    const parsed = parseEnum(item, 'intendedWork', INTENDED_WORK_VALUES)
    if (!seen.has(parsed)) {
      seen.add(parsed)
      result.push(parsed)
    }
  }
  return result
}

export function validateInspectionId(id: unknown): string {
  if (typeof id !== 'string' || !INSPECTION_ID_PATTERN.test(id)) {
    throw InspectionError.notFound()
  }
  return id
}

export function validateExpectedVersion(body: Record<string, unknown>): number {
  const version = body.expectedVersion
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    throw InspectionError.validation('expectedVersion is required')
  }
  return version
}

export function validateVersionedMutation(body: Record<string, unknown>): VersionedMutation {
  return { expectedVersion: validateExpectedVersion(body) }
}

export function validateCreateInspectionInput(body: Record<string, unknown>): CreateInspectionInput {
  rejectForbiddenFields(body, FORBIDDEN_INSPECTION_FIELDS)
  const input: CreateInspectionInput = {}
  if (body.title !== undefined) {
    input.title = requireString(body.title, 'title', FIELD_MAX_LENGTHS.title)
  }
  if (body.inspectionDate !== undefined) {
    input.inspectionDate = validateOptionalDate(body.inspectionDate, 'inspectionDate')
  }
  if (body.inspectorName !== undefined) {
    input.inspectorName = optionalString(body.inspectorName, 'inspectorName', FIELD_MAX_LENGTHS.inspectorName) ?? null
  }
  if (body.generalNotes !== undefined) {
    input.generalNotes = optionalString(body.generalNotes, 'generalNotes', FIELD_MAX_LENGTHS.generalNotes) ?? null
  }
  if (body.accessNotes !== undefined) {
    input.accessNotes = optionalString(body.accessNotes, 'accessNotes', FIELD_MAX_LENGTHS.accessNotes) ?? null
  }
  if (body.customerPresent !== undefined) {
    if (typeof body.customerPresent !== 'boolean' && body.customerPresent !== null) {
      throw InspectionError.validation('customerPresent must be boolean')
    }
    input.customerPresent = body.customerPresent as boolean | null
  }
  return input
}

export function validateUpdateInspectionInput(body: Record<string, unknown>): UpdateInspectionInput {
  rejectForbiddenFields(body, FORBIDDEN_INSPECTION_FIELDS)
  const input: UpdateInspectionInput = {}
  if (body.title !== undefined) {
    input.title = requireString(body.title, 'title', FIELD_MAX_LENGTHS.title)
  }
  if (body.inspectionDate !== undefined) {
    input.inspectionDate = validateOptionalDate(body.inspectionDate, 'inspectionDate')
  }
  if (body.inspectorName !== undefined) {
    input.inspectorName = trimOptional(body.inspectorName) as string | null
  }
  if (body.generalNotes !== undefined) {
    input.generalNotes = trimOptional(body.generalNotes) as string | null
  }
  if (body.accessNotes !== undefined) {
    input.accessNotes = trimOptional(body.accessNotes) as string | null
  }
  if (body.customerPresent !== undefined) {
    if (typeof body.customerPresent !== 'boolean' && body.customerPresent !== null) {
      throw InspectionError.validation('customerPresent must be boolean')
    }
    input.customerPresent = body.customerPresent as boolean | null
  }
  return input
}

function validateOptionalDate(value: unknown, field: string): string | null {
  if (value === null) return null
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    throw InspectionError.validation(`${field} must be YYYY-MM-DD`)
  }
  return value
}

export function validateInspectionListQuery(query: Record<string, unknown>): InspectionListQuery {
  const page = query.page !== undefined ? parsePositiveInt(query.page, 'page', 10000) : 1
  const rawPageSize = query.pageSize !== undefined ? parsePositiveInt(query.pageSize, 'pageSize', MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE
  const pageSize = Math.min(rawPageSize, MAX_PAGE_SIZE)
  const sort = query.sort === 'oldest' ? 'oldest' : ('newest' as InspectionSort)

  let status: InspectionStatus | undefined
  if (query.status !== undefined && query.status !== '') {
    status = parseEnum(query.status, 'status', INSPECTION_STATUSES)
  }

  let archived: 'active' | 'archived' | 'all' = 'active'
  if (query.archived === 'archived' || query.archived === 'true') {
    archived = 'archived'
  } else if (query.archived === 'all') {
    archived = 'all'
  }

  let search: string | undefined
  if (query.search !== undefined && query.search !== '') {
    search = requireString(query.search, 'search', FIELD_MAX_LENGTHS.search)
  }

  return { page, pageSize, sort, status, archived, search }
}

export function validateCreateAreaInput(body: Record<string, unknown>): CreateInspectionAreaInput {
  return {
    name: requireString(body.name, 'name', FIELD_MAX_LENGTHS.areaName),
    areaType: parseEnum(body.areaType, 'areaType', AREA_TYPES),
    floorLevel: body.floorLevel !== undefined ? (trimOptional(body.floorLevel) as string | null) : undefined,
    notes: body.notes !== undefined ? (trimOptional(body.notes) as string | null) : undefined,
  }
}

export function validateUpdateAreaInput(body: Record<string, unknown>): UpdateInspectionAreaInput {
  const input: UpdateInspectionAreaInput = {}
  if (body.name !== undefined) input.name = requireString(body.name, 'name', FIELD_MAX_LENGTHS.areaName)
  if (body.areaType !== undefined) input.areaType = parseEnum(body.areaType, 'areaType', AREA_TYPES)
  if (body.floorLevel !== undefined) input.floorLevel = trimOptional(body.floorLevel) as string | null
  if (body.notes !== undefined) input.notes = trimOptional(body.notes) as string | null
  return input
}

export function validateCreateSurfaceInput(body: Record<string, unknown>): CreateInspectionSurfaceInput {
  const measurementMode = parseEnum(body.measurementMode, 'measurementMode', MEASUREMENT_MODES)
  const input: CreateInspectionSurfaceInput = {
    name: requireString(body.name, 'name', FIELD_MAX_LENGTHS.surfaceName),
    surfaceType: parseEnum(body.surfaceType, 'surfaceType', SURFACE_TYPES),
    measurementMode,
    substrateType: body.substrateType !== undefined ? parseEnum(body.substrateType, 'substrateType', SUBSTRATE_TYPES) : undefined,
    condition: body.condition !== undefined ? parseEnum(body.condition, 'condition', CONDITIONS) : undefined,
    intendedWork: parseIntendedWork(body.intendedWork),
    width: parseDecimalField(body.width, 'width'),
    height: parseDecimalField(body.height, 'height'),
    length: parseDecimalField(body.length, 'length'),
    count: body.count !== undefined ? parsePositiveInt(body.count, 'count') : undefined,
    manualQuantity: parseDecimalField(body.manualQuantity, 'manualQuantity'),
    notes: body.notes !== undefined ? (trimOptional(body.notes) as string | null) : undefined,
  }
  validateSurfaceMeasurement(input)
  return input
}

export function validateUpdateSurfaceInput(body: Record<string, unknown>): UpdateInspectionSurfaceInput {
  const input: UpdateInspectionSurfaceInput = {}
  if (body.name !== undefined) input.name = requireString(body.name, 'name', FIELD_MAX_LENGTHS.surfaceName)
  if (body.surfaceType !== undefined) input.surfaceType = parseEnum(body.surfaceType, 'surfaceType', SURFACE_TYPES)
  if (body.substrateType !== undefined) input.substrateType = parseEnum(body.substrateType, 'substrateType', SUBSTRATE_TYPES)
  if (body.condition !== undefined) input.condition = parseEnum(body.condition, 'condition', CONDITIONS)
  if (body.intendedWork !== undefined) input.intendedWork = parseIntendedWork(body.intendedWork)
  if (body.measurementMode !== undefined) input.measurementMode = parseEnum(body.measurementMode, 'measurementMode', MEASUREMENT_MODES)
  if (body.width !== undefined) input.width = parseDecimalField(body.width, 'width')
  if (body.height !== undefined) input.height = parseDecimalField(body.height, 'height')
  if (body.length !== undefined) input.length = parseDecimalField(body.length, 'length')
  if (body.count !== undefined) input.count = parsePositiveInt(body.count, 'count')
  if (body.manualQuantity !== undefined) input.manualQuantity = parseDecimalField(body.manualQuantity, 'manualQuantity')
  if (body.notes !== undefined) input.notes = trimOptional(body.notes) as string | null
  return input
}

export function validateSurfaceMeasurement(input: {
  measurementMode: MeasurementMode
  width?: string | null
  height?: string | null
  length?: string | null
  count?: number
  manualQuantity?: string | null
}): void {
  try {
    computeGrossQuantity({
      measurementMode: input.measurementMode,
      width: input.width,
      height: input.height,
      length: input.length,
      count: input.count,
      manualQuantity: input.manualQuantity,
    })
    unitForMeasurementMode(input.measurementMode)
  } catch {
    throw InspectionError.measurementInvalid('Measurement values are invalid for the selected mode')
  }
}

export function validateCreateDeductionInput(body: Record<string, unknown>): CreateSurfaceDeductionInput {
  return {
    label: requireString(body.label, 'label', FIELD_MAX_LENGTHS.deductionLabel),
    deductionType: parseEnum(body.deductionType, 'deductionType', DEDUCTION_TYPES),
    width: parseDecimalField(body.width, 'width', true)!,
    height: parseDecimalField(body.height, 'height', true)!,
    count: body.count !== undefined ? parsePositiveInt(body.count, 'count') : undefined,
  }
}

export function validateUpdateDeductionInput(body: Record<string, unknown>): UpdateSurfaceDeductionInput {
  const input: UpdateSurfaceDeductionInput = {}
  if (body.label !== undefined) input.label = requireString(body.label, 'label', FIELD_MAX_LENGTHS.deductionLabel)
  if (body.deductionType !== undefined) input.deductionType = parseEnum(body.deductionType, 'deductionType', DEDUCTION_TYPES)
  if (body.width !== undefined) input.width = parseDecimalField(body.width, 'width', true)!
  if (body.height !== undefined) input.height = parseDecimalField(body.height, 'height', true)!
  if (body.count !== undefined) input.count = parsePositiveInt(body.count, 'count')
  return input
}

export function validateReorderInput(body: Record<string, unknown>): ReorderInput {
  const orderedIds = body.orderedIds
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    throw InspectionError.validation('orderedIds is required')
  }
  const ids = orderedIds.map((id) => validateInspectionId(id))
  return { orderedIds: ids }
}

export function defaultInspectionTitle(existingCount: number): string {
  if (existingCount === 0) return 'Werkopname'
  return `Werkopname ${existingCount + 1}`
}

export function normalizeSurfaceForSave(
  input: CreateInspectionSurfaceInput | UpdateInspectionSurfaceInput,
  existing?: {
    measurementMode: MeasurementMode
    width: string | null
    height: string | null
    length: string | null
    count: number
    manualQuantity: string | null
  },
  deductions: { width: string; height: string; count: number }[] = [],
) {
  const measurementMode = input.measurementMode ?? existing!.measurementMode
  const merged = {
    measurementMode,
    width: input.width !== undefined ? input.width : existing?.width ?? null,
    height: input.height !== undefined ? input.height : existing?.height ?? null,
    length: input.length !== undefined ? input.length : existing?.length ?? null,
    count: input.count !== undefined ? input.count : existing?.count ?? 1,
    manualQuantity: input.manualQuantity !== undefined ? input.manualQuantity : existing?.manualQuantity ?? null,
  }
  return computeSurfaceQuantities(merged, isAreaBasedMode(measurementMode) ? deductions : [])
}
