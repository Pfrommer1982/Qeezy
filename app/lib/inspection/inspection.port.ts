/* eslint-disable no-unused-vars -- Port method signatures document parameter intent */
import type { Decimal } from '~/generated/prisma/client/runtime/library'
import type {
  Inspection as PrismaInspection,
  InspectionArea as PrismaInspectionArea,
  InspectionSurface as PrismaInspectionSurface,
  SurfaceDeduction as PrismaSurfaceDeduction,
} from '~/generated/prisma/client'
import type {
  CreateInspectionAreaInput,
  CreateInspectionInput,
  CreateInspectionSurfaceInput,
  CreateSurfaceDeductionInput,
  Inspection,
  InspectionArea,
  InspectionListItem,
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
import { computeInspectionTotals, flattenSurfaces } from '~/lib/inspection/inspection.calculations'

export type InspectionAggregateRecord = PrismaInspection & {
  areas: (PrismaInspectionArea & {
    surfaces: (PrismaInspectionSurface & { deductions: PrismaSurfaceDeduction[] })[]
  })[]
}

function decimalToString(value: Decimal | null | undefined): string | null {
  if (value === null || value === undefined) return null
  return value.toString()
}

function requiredDecimal(value: Decimal): string {
  return value.toString()
}

export function mapPrismaDeduction(record: PrismaSurfaceDeduction): SurfaceDeduction {
  return {
    id: record.id,
    companyId: record.companyId,
    inspectionSurfaceId: record.inspectionSurfaceId,
    label: record.label,
    deductionType: record.deductionType,
    width: requiredDecimal(record.width),
    height: requiredDecimal(record.height),
    count: record.count,
    quantity: requiredDecimal(record.quantity),
    sequence: record.sequence,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

export function mapPrismaSurface(
  record: PrismaInspectionSurface & { deductions?: PrismaSurfaceDeduction[] },
): InspectionSurface {
  return {
    id: record.id,
    companyId: record.companyId,
    inspectionAreaId: record.inspectionAreaId,
    name: record.name,
    surfaceType: record.surfaceType,
    substrateType: record.substrateType,
    condition: record.condition,
    intendedWork: [...record.intendedWork],
    measurementMode: record.measurementMode,
    width: decimalToString(record.width),
    height: decimalToString(record.height),
    length: decimalToString(record.length),
    count: record.count,
    manualQuantity: decimalToString(record.manualQuantity),
    unit: record.unit,
    grossQuantity: requiredDecimal(record.grossQuantity),
    deductionQuantity: requiredDecimal(record.deductionQuantity),
    netQuantity: requiredDecimal(record.netQuantity),
    notes: record.notes,
    sequence: record.sequence,
    deductions: (record.deductions ?? []).map(mapPrismaDeduction),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

export function mapPrismaArea(
  record: PrismaInspectionArea & {
    surfaces?: (PrismaInspectionSurface & { deductions?: PrismaSurfaceDeduction[] })[]
  },
): InspectionArea {
  return {
    id: record.id,
    companyId: record.companyId,
    inspectionId: record.inspectionId,
    name: record.name,
    areaType: record.areaType,
    floorLevel: record.floorLevel,
    sequence: record.sequence,
    notes: record.notes,
    surfaces: (record.surfaces ?? []).map(mapPrismaSurface),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

export function mapPrismaInspection(record: InspectionAggregateRecord): Inspection {
  return {
    id: record.id,
    companyId: record.companyId,
    projectId: record.projectId,
    title: record.title,
    status: record.status,
    version: record.version,
    inspectionDate: record.inspectionDate,
    inspectorName: record.inspectorName,
    generalNotes: record.generalNotes,
    accessNotes: record.accessNotes,
    customerPresent: record.customerPresent,
    archivedAt: record.archivedAt,
    readyAt: record.readyAt,
    areas: record.areas.map(mapPrismaArea),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

export function mapPrismaInspectionListItem(record: InspectionAggregateRecord): InspectionListItem {
  const inspection = mapPrismaInspection(record)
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

export interface InspectionPort {
  listForProjectForCompany(
    companyId: string,
    projectId: string,
    query: InspectionListQuery,
  ): Promise<InspectionListResult>
  countForProjectForCompany(companyId: string, projectId: string): Promise<number>
  findAggregateByIdForCompany(companyId: string, inspectionId: string): Promise<Inspection | null>
  createForProjectForCompany(
    companyId: string,
    projectId: string,
    input: CreateInspectionInput & { title: string },
  ): Promise<Inspection>
  updateForCompany(
    companyId: string,
    inspectionId: string,
    expectedVersion: number,
    input: UpdateInspectionInput,
  ): Promise<Inspection | null>
  markReadyForCompany(
    companyId: string,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection | null>
  reopenForCompany(
    companyId: string,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection | null>
  archiveForCompany(
    companyId: string,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection | null>
  restoreForCompany(
    companyId: string,
    inspectionId: string,
    expectedVersion: number,
  ): Promise<Inspection | null>
  addAreaForCompany(
    companyId: string,
    inspectionId: string,
    expectedVersion: number,
    input: CreateInspectionAreaInput,
  ): Promise<Inspection | null>
  updateAreaForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: UpdateInspectionAreaInput,
  ): Promise<Inspection | null>
  removeAreaForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
  ): Promise<Inspection | null>
  reorderAreasForCompany(
    companyId: string,
    inspectionId: string,
    expectedVersion: number,
    input: ReorderInput,
  ): Promise<Inspection | null>
  addSurfaceForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: CreateInspectionSurfaceInput,
  ): Promise<Inspection | null>
  updateSurfaceForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    surfaceId: string,
    expectedVersion: number,
    input: UpdateInspectionSurfaceInput,
  ): Promise<Inspection | null>
  removeSurfaceForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    surfaceId: string,
    expectedVersion: number,
  ): Promise<Inspection | null>
  reorderSurfacesForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: ReorderInput,
  ): Promise<Inspection | null>
  addDeductionForCompany(
    companyId: string,
    inspectionId: string,
    surfaceId: string,
    expectedVersion: number,
    input: CreateSurfaceDeductionInput,
  ): Promise<Inspection | null>
  updateDeductionForCompany(
    companyId: string,
    inspectionId: string,
    surfaceId: string,
    deductionId: string,
    expectedVersion: number,
    input: UpdateSurfaceDeductionInput,
  ): Promise<Inspection | null>
  removeDeductionForCompany(
    companyId: string,
    inspectionId: string,
    surfaceId: string,
    deductionId: string,
    expectedVersion: number,
  ): Promise<Inspection | null>
  reorderDeductionsForCompany(
    companyId: string,
    inspectionId: string,
    surfaceId: string,
    expectedVersion: number,
    input: ReorderInput,
  ): Promise<Inspection | null>
}

export type VersionCheckResult = 'ok' | 'not_found' | 'version_conflict' | 'not_editable'
