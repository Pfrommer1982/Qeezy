export type InspectionStatus = 'DRAFT' | 'READY' | 'REOPENED'

export type InspectionAreaType =
  | 'ROOM'
  | 'HALL'
  | 'STAIRCASE'
  | 'EXTERIOR'
  | 'FACADE'
  | 'CEILING_ZONE'
  | 'OTHER'

export type SurfaceType =
  | 'WALL'
  | 'CEILING'
  | 'FLOOR'
  | 'DOOR'
  | 'WINDOW_FRAME'
  | 'WINDOW'
  | 'SKIRTING_BOARD'
  | 'RADIATOR'
  | 'STAIR'
  | 'FACADE'
  | 'WOODWORK'
  | 'OTHER'

export type SubstrateType =
  | 'PLASTER'
  | 'PLASTERBOARD'
  | 'CONCRETE'
  | 'BRICK'
  | 'WOOD'
  | 'METAL'
  | 'PLASTIC'
  | 'EXISTING_PAINT'
  | 'WALLPAPER'
  | 'GLASS'
  | 'UNKNOWN'
  | 'OTHER'

export type SurfaceCondition =
  | 'GOOD'
  | 'FAIR'
  | 'POOR'
  | 'DAMAGED'
  | 'CONTAMINATED'
  | 'MOISTURE_SUSPECTED'
  | 'UNKNOWN'

export type IntendedWork =
  | 'CLEAN'
  | 'DEGREASE'
  | 'SAND'
  | 'SCRAPE'
  | 'REPAIR'
  | 'FILL'
  | 'PRIME'
  | 'APPLY_BASE_COAT'
  | 'APPLY_FINISH_COAT'
  | 'REMOVE_WALLPAPER'
  | 'APPLY_WALLPAPER'
  | 'SEAL'
  | 'CAULK'
  | 'PROTECT'
  | 'OTHER'

export type MeasurementMode =
  | 'RECTANGLE'
  | 'LINEAR'
  | 'COUNT'
  | 'MANUAL_AREA'
  | 'MANUAL_LENGTH'
  | 'MANUAL_COUNT'

export type MeasurementUnit = 'M2' | 'M' | 'PIECE'

export type DeductionType = 'DOOR' | 'WINDOW' | 'OPENING' | 'CUSTOM'

export type InspectionSort = 'newest' | 'oldest'

export interface SurfaceDeduction {
  id: string
  companyId: string
  inspectionSurfaceId: string
  label: string
  deductionType: DeductionType
  width: string
  height: string
  count: number
  quantity: string
  sequence: number
  createdAt: Date
  updatedAt: Date
}

export interface InspectionSurface {
  id: string
  companyId: string
  inspectionAreaId: string
  name: string
  surfaceType: SurfaceType
  substrateType: SubstrateType
  condition: SurfaceCondition
  intendedWork: IntendedWork[]
  measurementMode: MeasurementMode
  width: string | null
  height: string | null
  length: string | null
  count: number
  manualQuantity: string | null
  unit: MeasurementUnit
  grossQuantity: string
  deductionQuantity: string
  netQuantity: string
  notes: string | null
  sequence: number
  deductions: SurfaceDeduction[]
  createdAt: Date
  updatedAt: Date
}

export interface InspectionArea {
  id: string
  companyId: string
  inspectionId: string
  name: string
  areaType: InspectionAreaType
  floorLevel: string | null
  sequence: number
  notes: string | null
  surfaces: InspectionSurface[]
  createdAt: Date
  updatedAt: Date
}

export interface Inspection {
  id: string
  companyId: string
  projectId: string
  title: string
  status: InspectionStatus
  version: number
  inspectionDate: Date | null
  inspectorName: string | null
  generalNotes: string | null
  accessNotes: string | null
  customerPresent: boolean | null
  archivedAt: Date | null
  readyAt: Date | null
  areas: InspectionArea[]
  createdAt: Date
  updatedAt: Date
}

export interface InspectionListItem {
  id: string
  projectId: string
  title: string
  status: InspectionStatus
  version: number
  inspectorName: string | null
  areaCount: number
  surfaceCount: number
  totalM2: string
  totalM: string
  totalPieces: string
  archivedAt: Date | null
  readyAt: Date | null
  updatedAt: Date
  createdAt: Date
}

export interface InspectionListQuery {
  page?: number
  pageSize?: number
  sort?: InspectionSort
  status?: InspectionStatus
  archived?: 'active' | 'archived' | 'all'
  search?: string
}

export interface InspectionListResult {
  items: InspectionListItem[]
  total: number
  page: number
  pageSize: number
}

export interface InspectionSummary {
  areaCount: number
  surfaceCount: number
  totalsByUnit: {
    M2: string
    M: string
    PIECE: string
  }
  totalsBySurfaceType: Record<string, string>
  substrateDistribution: Record<string, number>
  unknownSubstrateCount: number
  poorConditionCount: number
  status: InspectionStatus
  readyAt: Date | null
  updatedAt: Date
}

export interface CreateInspectionInput {
  title?: string
  inspectionDate?: string | null
  inspectorName?: string | null
  generalNotes?: string | null
  accessNotes?: string | null
  customerPresent?: boolean | null
}

export interface UpdateInspectionInput {
  title?: string
  inspectionDate?: string | null
  inspectorName?: string | null
  generalNotes?: string | null
  accessNotes?: string | null
  customerPresent?: boolean | null
}

export interface CreateInspectionAreaInput {
  name: string
  areaType: InspectionAreaType
  floorLevel?: string | null
  notes?: string | null
}

export interface UpdateInspectionAreaInput {
  name?: string
  areaType?: InspectionAreaType
  floorLevel?: string | null
  notes?: string | null
}

export interface CreateInspectionSurfaceInput {
  name: string
  surfaceType: SurfaceType
  substrateType?: SubstrateType
  condition?: SurfaceCondition
  intendedWork?: IntendedWork[]
  measurementMode: MeasurementMode
  width?: string | null
  height?: string | null
  length?: string | null
  count?: number
  manualQuantity?: string | null
  notes?: string | null
}

export interface UpdateInspectionSurfaceInput {
  name?: string
  surfaceType?: SurfaceType
  substrateType?: SubstrateType
  condition?: SurfaceCondition
  intendedWork?: IntendedWork[]
  measurementMode?: MeasurementMode
  width?: string | null
  height?: string | null
  length?: string | null
  count?: number
  manualQuantity?: string | null
  notes?: string | null
}

export interface CreateSurfaceDeductionInput {
  label: string
  deductionType: DeductionType
  width: string
  height: string
  count?: number
}

export interface UpdateSurfaceDeductionInput {
  label?: string
  deductionType?: DeductionType
  width?: string
  height?: string
  count?: number
}

export interface ReorderInput {
  orderedIds: string[]
}

export interface VersionedMutation {
  expectedVersion: number
}

export interface SurfaceDeductionResponse {
  id: string
  label: string
  deductionType: DeductionType
  width: string
  height: string
  count: number
  quantity: string
  sequence: number
  createdAt: string
  updatedAt: string
}

export interface InspectionSurfaceResponse {
  id: string
  name: string
  surfaceType: SurfaceType
  substrateType: SubstrateType
  condition: SurfaceCondition
  intendedWork: IntendedWork[]
  measurementMode: MeasurementMode
  width: string | null
  height: string | null
  length: string | null
  count: number
  manualQuantity: string | null
  unit: MeasurementUnit
  grossQuantity: string
  deductionQuantity: string
  netQuantity: string
  notes: string | null
  sequence: number
  deductions: SurfaceDeductionResponse[]
  createdAt: string
  updatedAt: string
}

export interface InspectionAreaResponse {
  id: string
  name: string
  areaType: InspectionAreaType
  floorLevel: string | null
  sequence: number
  notes: string | null
  surfaces: InspectionSurfaceResponse[]
  createdAt: string
  updatedAt: string
}

export interface InspectionResponse {
  id: string
  projectId: string
  title: string
  status: InspectionStatus
  version: number
  inspectionDate: string | null
  inspectorName: string | null
  generalNotes: string | null
  accessNotes: string | null
  customerPresent: boolean | null
  archivedAt: string | null
  readyAt: string | null
  areas: InspectionAreaResponse[]
  createdAt: string
  updatedAt: string
}

export interface InspectionListItemResponse {
  id: string
  projectId: string
  title: string
  status: InspectionStatus
  version: number
  inspectorName: string | null
  areaCount: number
  surfaceCount: number
  totalM2: string
  totalM: string
  totalPieces: string
  archivedAt: string | null
  readyAt: string | null
  updatedAt: string
  createdAt: string
}

export interface InspectionListResponse {
  items: InspectionListItemResponse[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

function toIsoDate(value: Date | null): string | null {
  if (!value) return null
  return value.toISOString().slice(0, 10)
}

function toIsoDateTime(value: Date | null): string | null {
  return value ? value.toISOString() : null
}

export function toSurfaceDeductionResponse(deduction: SurfaceDeduction): SurfaceDeductionResponse {
  return {
    id: deduction.id,
    label: deduction.label,
    deductionType: deduction.deductionType,
    width: deduction.width,
    height: deduction.height,
    count: deduction.count,
    quantity: deduction.quantity,
    sequence: deduction.sequence,
    createdAt: deduction.createdAt.toISOString(),
    updatedAt: deduction.updatedAt.toISOString(),
  }
}

export function toInspectionSurfaceResponse(surface: InspectionSurface): InspectionSurfaceResponse {
  return {
    id: surface.id,
    name: surface.name,
    surfaceType: surface.surfaceType,
    substrateType: surface.substrateType,
    condition: surface.condition,
    intendedWork: surface.intendedWork,
    measurementMode: surface.measurementMode,
    width: surface.width,
    height: surface.height,
    length: surface.length,
    count: surface.count,
    manualQuantity: surface.manualQuantity,
    unit: surface.unit,
    grossQuantity: surface.grossQuantity,
    deductionQuantity: surface.deductionQuantity,
    netQuantity: surface.netQuantity,
    notes: surface.notes,
    sequence: surface.sequence,
    deductions: surface.deductions.map(toSurfaceDeductionResponse),
    createdAt: surface.createdAt.toISOString(),
    updatedAt: surface.updatedAt.toISOString(),
  }
}

export function toInspectionAreaResponse(area: InspectionArea): InspectionAreaResponse {
  return {
    id: area.id,
    name: area.name,
    areaType: area.areaType,
    floorLevel: area.floorLevel,
    sequence: area.sequence,
    notes: area.notes,
    surfaces: area.surfaces.map(toInspectionSurfaceResponse),
    createdAt: area.createdAt.toISOString(),
    updatedAt: area.updatedAt.toISOString(),
  }
}

export function toInspectionResponse(inspection: Inspection): InspectionResponse {
  return {
    id: inspection.id,
    projectId: inspection.projectId,
    title: inspection.title,
    status: inspection.status,
    version: inspection.version,
    inspectionDate: toIsoDate(inspection.inspectionDate),
    inspectorName: inspection.inspectorName,
    generalNotes: inspection.generalNotes,
    accessNotes: inspection.accessNotes,
    customerPresent: inspection.customerPresent,
    archivedAt: toIsoDateTime(inspection.archivedAt),
    readyAt: toIsoDateTime(inspection.readyAt),
    areas: inspection.areas.map(toInspectionAreaResponse),
    createdAt: inspection.createdAt.toISOString(),
    updatedAt: inspection.updatedAt.toISOString(),
  }
}

export function toInspectionListItemResponse(item: InspectionListItem): InspectionListItemResponse {
  return {
    id: item.id,
    projectId: item.projectId,
    title: item.title,
    status: item.status,
    version: item.version,
    inspectorName: item.inspectorName,
    areaCount: item.areaCount,
    surfaceCount: item.surfaceCount,
    totalM2: item.totalM2,
    totalM: item.totalM,
    totalPieces: item.totalPieces,
    archivedAt: toIsoDateTime(item.archivedAt),
    readyAt: toIsoDateTime(item.readyAt),
    updatedAt: item.updatedAt.toISOString(),
    createdAt: item.createdAt.toISOString(),
  }
}

export function toInspectionListResponse(result: InspectionListResult): InspectionListResponse {
  const page = result.page ?? 1
  const pageSize = result.pageSize ?? result.items.length
  const totalPages = result.total === 0 ? 0 : Math.ceil(result.total / pageSize)

  return {
    items: result.items.map(toInspectionListItemResponse),
    total: result.total,
    page,
    pageSize,
    totalPages,
  }
}
