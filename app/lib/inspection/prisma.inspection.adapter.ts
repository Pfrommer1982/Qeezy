import { Prisma } from '~/generated/prisma/client'
import type { PrismaClient } from '~/lib/db/create-prisma-client'
import { InspectionError } from '~/lib/inspection/inspection.errors'
import {
  computeDeductionQuantity,
  computeSurfaceQuantities,
  isAreaBasedMode,
} from '~/lib/inspection/inspection.calculations'
import {
  type InspectionAggregateRecord,
  type InspectionPort,
  mapPrismaInspection,
  mapPrismaInspectionListItem,
} from '~/lib/inspection/inspection.port'
import { isInspectionEditable } from '~/lib/inspection/inspection.status-transitions'
import { normalizeSurfaceForSave } from '~/lib/inspection/inspection.validation'
import type {
  CreateInspectionAreaInput,
  CreateInspectionInput,
  CreateInspectionSurfaceInput,
  CreateSurfaceDeductionInput,
  InspectionListQuery,
  ReorderInput,
  UpdateInspectionAreaInput,
  UpdateInspectionInput,
  UpdateInspectionSurfaceInput,
  UpdateSurfaceDeductionInput,
} from '~/types/inspection'

type PrismaTx = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends' | '$use'
>

const AGGREGATE_INCLUDE = {
  areas: {
    orderBy: { sequence: 'asc' as const },
    include: {
      surfaces: {
        orderBy: { sequence: 'asc' as const },
        include: {
          deductions: { orderBy: { sequence: 'asc' as const } },
        },
      },
    },
  },
} as const

function toDecimal(value: string | null | undefined): Prisma.Decimal | null {
  if (value === null || value === undefined) return null
  return new Prisma.Decimal(value)
}

function buildListWhere(companyId: string, projectId: string, query: InspectionListQuery) {
  const where: Prisma.InspectionWhereInput = {
    companyId,
    projectId,
  }

  if (query.archived === 'active') {
    where.archivedAt = null
  } else if (query.archived === 'archived') {
    where.archivedAt = { not: null }
  }

  if (query.status) {
    where.status = query.status
  }

  if (query.search) {
    where.title = { contains: query.search, mode: 'insensitive' }
  }

  return where
}

export class PrismaInspectionAdapter implements InspectionPort {
  private readonly prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  async listForProjectForCompany(
    companyId: string,
    projectId: string,
    query: InspectionListQuery,
  ) {
    const where = buildListWhere(companyId, projectId, query)
    const page = query.page ?? 1
    const pageSize = query.pageSize ?? 20
    const skip = (page - 1) * pageSize
    const orderBy =
      query.sort === 'oldest' ? { createdAt: 'asc' as const } : { createdAt: 'desc' as const }

    const [total, records] = await this.prisma.$transaction([
      this.prisma.inspection.count({ where }),
      this.prisma.inspection.findMany({
        where,
        orderBy,
        skip,
        take: pageSize,
        include: AGGREGATE_INCLUDE,
      }),
    ])

    return {
      items: records.map(mapPrismaInspectionListItem),
      total,
      page,
      pageSize,
    }
  }

  countForProjectForCompany(companyId: string, projectId: string) {
    return this.prisma.inspection.count({
      where: { companyId, projectId, archivedAt: null },
    })
  }

  findAggregateByIdForCompany(companyId: string, inspectionId: string) {
    return this.prisma.inspection
      .findFirst({
        where: { id: inspectionId, companyId },
        include: AGGREGATE_INCLUDE,
      })
      .then((record) => (record ? mapPrismaInspection(record as InspectionAggregateRecord) : null))
  }

  async createForProjectForCompany(
    companyId: string,
    projectId: string,
    input: CreateInspectionInput & { title: string },
  ) {
    const record = await this.prisma.inspection.create({
      data: {
        companyId,
        projectId,
        title: input.title,
        inspectionDate: input.inspectionDate ? new Date(input.inspectionDate) : null,
        inspectorName: input.inspectorName ?? null,
        generalNotes: input.generalNotes ?? null,
        accessNotes: input.accessNotes ?? null,
        customerPresent: input.customerPresent ?? null,
      },
      include: AGGREGATE_INCLUDE,
    })

    return mapPrismaInspection(record as InspectionAggregateRecord)
  }

  updateForCompany(
    companyId: string,
    inspectionId: string,
    expectedVersion: number,
    input: UpdateInspectionInput,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      await tx.inspection.update({
        where: { id: inspectionId },
        data: {
          title: input.title,
          inspectionDate:
            input.inspectionDate !== undefined
              ? input.inspectionDate
                ? new Date(input.inspectionDate)
                : null
              : undefined,
          inspectorName: input.inspectorName,
          generalNotes: input.generalNotes,
          accessNotes: input.accessNotes,
          customerPresent: input.customerPresent,
        },
      })
    })
  }

  markReadyForCompany(companyId: string, inspectionId: string, expectedVersion: number) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, {}, async (tx, inspection) => {
      if (inspection.archivedAt) {
        throw InspectionError.notEditable()
      }
      await tx.inspection.update({
        where: { id: inspectionId },
        data: {
          status: 'READY',
          readyAt: new Date(),
        },
      })
    })
  }

  reopenForCompany(companyId: string, inspectionId: string, expectedVersion: number) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, {}, async (tx, inspection) => {
      if (inspection.archivedAt) {
        throw InspectionError.notEditable()
      }
      await tx.inspection.update({
        where: { id: inspectionId },
        data: { status: 'REOPENED' },
      })
    })
  }

  archiveForCompany(companyId: string, inspectionId: string, expectedVersion: number) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, {}, async (tx, inspection) => {
      if (inspection.archivedAt) {
        throw InspectionError.alreadyArchived()
      }
      await tx.inspection.update({
        where: { id: inspectionId },
        data: { archivedAt: new Date() },
      })
    })
  }

  restoreForCompany(companyId: string, inspectionId: string, expectedVersion: number) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, {}, async (tx, inspection) => {
      if (!inspection.archivedAt) {
        throw InspectionError.notArchived()
      }
      await tx.inspection.update({
        where: { id: inspectionId },
        data: { archivedAt: null },
      })
    })
  }

  addAreaForCompany(
    companyId: string,
    inspectionId: string,
    expectedVersion: number,
    input: CreateInspectionAreaInput,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      const maxSequence = await tx.inspectionArea.aggregate({
        where: { inspectionId, companyId },
        _max: { sequence: true },
      })
      const sequence = (maxSequence._max.sequence ?? 0) + 1

      await tx.inspectionArea.create({
        data: {
          companyId,
          inspectionId,
          name: input.name,
          areaType: input.areaType,
          floorLevel: input.floorLevel ?? null,
          notes: input.notes ?? null,
          sequence,
        },
      })
    })
  }

  updateAreaForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: UpdateInspectionAreaInput,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      const area = await tx.inspectionArea.findFirst({
        where: { id: areaId, inspectionId, companyId },
      })
      if (!area) {
        throw InspectionError.areaNotFound()
      }

      await tx.inspectionArea.update({
        where: { id: areaId },
        data: {
          name: input.name,
          areaType: input.areaType,
          floorLevel: input.floorLevel,
          notes: input.notes,
        },
      })
    })
  }

  removeAreaForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      const area = await tx.inspectionArea.findFirst({
        where: { id: areaId, inspectionId, companyId },
      })
      if (!area) {
        throw InspectionError.areaNotFound()
      }

      await tx.inspectionArea.delete({ where: { id: areaId } })
    })
  }

  reorderAreasForCompany(
    companyId: string,
    inspectionId: string,
    expectedVersion: number,
    input: ReorderInput,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      const areas = await tx.inspectionArea.findMany({
        where: { inspectionId, companyId },
        select: { id: true },
      })
      this.assertReorderIds(areas.map((area) => area.id), input.orderedIds)

      for (let index = 0; index < input.orderedIds.length; index++) {
        await tx.inspectionArea.update({
          where: { id: input.orderedIds[index] },
          data: { sequence: index + 1 },
        })
      }
    })
  }

  addSurfaceForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: CreateInspectionSurfaceInput,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      const area = await tx.inspectionArea.findFirst({
        where: { id: areaId, inspectionId, companyId },
      })
      if (!area) {
        throw InspectionError.areaNotFound()
      }

      const quantities = normalizeSurfaceForSave(input)
      const maxSequence = await tx.inspectionSurface.aggregate({
        where: { inspectionAreaId: areaId, companyId },
        _max: { sequence: true },
      })
      const sequence = (maxSequence._max.sequence ?? 0) + 1

      await tx.inspectionSurface.create({
        data: {
          companyId,
          inspectionAreaId: areaId,
          name: input.name,
          surfaceType: input.surfaceType,
          substrateType: input.substrateType ?? 'UNKNOWN',
          condition: input.condition ?? 'UNKNOWN',
          intendedWork: input.intendedWork ?? [],
          measurementMode: input.measurementMode,
          width: toDecimal(input.width),
          height: toDecimal(input.height),
          length: toDecimal(input.length),
          count: input.count ?? 1,
          manualQuantity: toDecimal(input.manualQuantity),
          unit: quantities.unit,
          grossQuantity: quantities.grossQuantity,
          deductionQuantity: quantities.deductionQuantity,
          netQuantity: quantities.netQuantity,
          notes: input.notes ?? null,
          sequence,
        },
      })
    })
  }

  updateSurfaceForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    surfaceId: string,
    expectedVersion: number,
    input: UpdateInspectionSurfaceInput,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      const surface = await this.requireSurface(tx, companyId, inspectionId, areaId, surfaceId)
      const deductions = await tx.surfaceDeduction.findMany({
        where: { inspectionSurfaceId: surfaceId, companyId },
      })

      let quantities
      try {
        quantities = normalizeSurfaceForSave(
          input,
          {
            measurementMode: surface.measurementMode,
            width: surface.width?.toString() ?? null,
            height: surface.height?.toString() ?? null,
            length: surface.length?.toString() ?? null,
            count: surface.count,
            manualQuantity: surface.manualQuantity?.toString() ?? null,
          },
          deductions.map((deduction) => ({
            width: deduction.width.toString(),
            height: deduction.height.toString(),
            count: deduction.count,
          })),
        )
      } catch {
        throw InspectionError.measurementInvalid('Measurement values are invalid for the selected mode')
      }

      await tx.inspectionSurface.update({
        where: { id: surfaceId },
        data: {
          name: input.name,
          surfaceType: input.surfaceType,
          substrateType: input.substrateType,
          condition: input.condition,
          intendedWork: input.intendedWork,
          measurementMode: input.measurementMode,
          width: input.width !== undefined ? toDecimal(input.width) : undefined,
          height: input.height !== undefined ? toDecimal(input.height) : undefined,
          length: input.length !== undefined ? toDecimal(input.length) : undefined,
          count: input.count,
          manualQuantity: input.manualQuantity !== undefined ? toDecimal(input.manualQuantity) : undefined,
          unit: quantities.unit,
          grossQuantity: quantities.grossQuantity,
          deductionQuantity: quantities.deductionQuantity,
          netQuantity: quantities.netQuantity,
          notes: input.notes,
        },
      })
    })
  }

  removeSurfaceForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    surfaceId: string,
    expectedVersion: number,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      await this.requireSurface(tx, companyId, inspectionId, areaId, surfaceId)
      await tx.inspectionSurface.delete({ where: { id: surfaceId } })
    })
  }

  reorderSurfacesForCompany(
    companyId: string,
    inspectionId: string,
    areaId: string,
    expectedVersion: number,
    input: ReorderInput,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      const area = await tx.inspectionArea.findFirst({
        where: { id: areaId, inspectionId, companyId },
      })
      if (!area) {
        throw InspectionError.areaNotFound()
      }

      const surfaces = await tx.inspectionSurface.findMany({
        where: { inspectionAreaId: areaId, companyId },
        select: { id: true },
      })
      this.assertReorderIds(
        surfaces.map((surface) => surface.id),
        input.orderedIds,
      )

      for (let index = 0; index < input.orderedIds.length; index++) {
        await tx.inspectionSurface.update({
          where: { id: input.orderedIds[index] },
          data: { sequence: index + 1 },
        })
      }
    })
  }

  addDeductionForCompany(
    companyId: string,
    inspectionId: string,
    surfaceId: string,
    expectedVersion: number,
    input: CreateSurfaceDeductionInput,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      const surface = await this.requireSurfaceById(tx, companyId, inspectionId, surfaceId)
      if (!isAreaBasedMode(surface.measurementMode)) {
        throw InspectionError.validation('Deductions are only allowed for area-based surfaces')
      }

      const maxSequence = await tx.surfaceDeduction.aggregate({
        where: { inspectionSurfaceId: surfaceId, companyId },
        _max: { sequence: true },
      })
      const sequence = (maxSequence._max.sequence ?? 0) + 1
      const count = input.count ?? 1
      const quantity = computeDeductionQuantity({
        width: input.width,
        height: input.height,
        count,
      })

      await tx.surfaceDeduction.create({
        data: {
          companyId,
          inspectionSurfaceId: surfaceId,
          label: input.label,
          deductionType: input.deductionType,
          width: toDecimal(input.width)!,
          height: toDecimal(input.height)!,
          count,
          quantity,
          sequence,
        },
      })

      await this.recalculateSurfaceQuantities(tx, surfaceId, companyId)
    })
  }

  updateDeductionForCompany(
    companyId: string,
    inspectionId: string,
    surfaceId: string,
    deductionId: string,
    expectedVersion: number,
    input: UpdateSurfaceDeductionInput,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      await this.requireSurfaceById(tx, companyId, inspectionId, surfaceId)
      const deduction = await tx.surfaceDeduction.findFirst({
        where: { id: deductionId, inspectionSurfaceId: surfaceId, companyId },
      })
      if (!deduction) {
        throw InspectionError.deductionNotFound()
      }

      const width = input.width ?? deduction.width.toString()
      const height = input.height ?? deduction.height.toString()
      const count = input.count ?? deduction.count
      const quantity = computeDeductionQuantity({ width, height, count })

      await tx.surfaceDeduction.update({
        where: { id: deductionId },
        data: {
          label: input.label,
          deductionType: input.deductionType,
          width: toDecimal(width)!,
          height: toDecimal(height)!,
          count,
          quantity,
        },
      })

      await this.recalculateSurfaceQuantities(tx, surfaceId, companyId)
    })
  }

  removeDeductionForCompany(
    companyId: string,
    inspectionId: string,
    surfaceId: string,
    deductionId: string,
    expectedVersion: number,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      await this.requireSurfaceById(tx, companyId, inspectionId, surfaceId)
      const deduction = await tx.surfaceDeduction.findFirst({
        where: { id: deductionId, inspectionSurfaceId: surfaceId, companyId },
      })
      if (!deduction) {
        throw InspectionError.deductionNotFound()
      }

      await tx.surfaceDeduction.delete({ where: { id: deductionId } })
      await this.recalculateSurfaceQuantities(tx, surfaceId, companyId)
    })
  }

  reorderDeductionsForCompany(
    companyId: string,
    inspectionId: string,
    surfaceId: string,
    expectedVersion: number,
    input: ReorderInput,
  ) {
    return this.withVersionedMutation(companyId, inspectionId, expectedVersion, { requireEditable: true }, async (tx) => {
      await this.requireSurfaceById(tx, companyId, inspectionId, surfaceId)
      const deductions = await tx.surfaceDeduction.findMany({
        where: { inspectionSurfaceId: surfaceId, companyId },
        select: { id: true },
      })
      this.assertReorderIds(
        deductions.map((deduction) => deduction.id),
        input.orderedIds,
      )

      for (let index = 0; index < input.orderedIds.length; index++) {
        await tx.surfaceDeduction.update({
          where: { id: input.orderedIds[index] },
          data: { sequence: index + 1 },
        })
      }
    })
  }

  private async withVersionedMutation(
    companyId: string,
    inspectionId: string,
    expectedVersion: number,
    options: { requireEditable?: boolean },
    // eslint-disable-next-line no-unused-vars -- callback signature documents transaction context
    mutate: (tx: PrismaTx, inspection: InspectionAggregateRecord) => Promise<void>,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.inspection.findFirst({
        where: { id: inspectionId, companyId },
        include: AGGREGATE_INCLUDE,
      })

      if (!record) {
        return null
      }

      if (record.version !== expectedVersion) {
        throw InspectionError.versionConflict()
      }

      if (options.requireEditable && !isInspectionEditable(record.status, record.archivedAt)) {
        throw InspectionError.notEditable()
      }

      await mutate(tx, record as InspectionAggregateRecord)

      await tx.inspection.update({
        where: { id: inspectionId },
        data: { version: { increment: 1 } },
      })

      const updated = await tx.inspection.findFirstOrThrow({
        where: { id: inspectionId, companyId },
        include: AGGREGATE_INCLUDE,
      })

      return mapPrismaInspection(updated as InspectionAggregateRecord)
    })
  }

  private assertReorderIds(existingIds: string[], orderedIds: string[]): void {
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

  private async requireSurface(
    tx: PrismaTx,
    companyId: string,
    inspectionId: string,
    areaId: string,
    surfaceId: string,
  ) {
    const surface = await tx.inspectionSurface.findFirst({
      where: {
        id: surfaceId,
        companyId,
        area: { id: areaId, inspectionId, companyId },
      },
    })
    if (!surface) {
      throw InspectionError.surfaceNotFound()
    }
    return surface
  }

  private async requireSurfaceById(
    tx: PrismaTx,
    companyId: string,
    inspectionId: string,
    surfaceId: string,
  ) {
    const surface = await tx.inspectionSurface.findFirst({
      where: {
        id: surfaceId,
        companyId,
        area: { inspectionId, companyId },
      },
    })
    if (!surface) {
      throw InspectionError.surfaceNotFound()
    }
    return surface
  }

  private async recalculateSurfaceQuantities(tx: PrismaTx, surfaceId: string, companyId: string) {
    const surface = await tx.inspectionSurface.findFirst({
      where: { id: surfaceId, companyId },
      include: { deductions: true },
    })
    if (!surface) {
      throw InspectionError.surfaceNotFound()
    }

    let quantities
    try {
      quantities = computeSurfaceQuantities(
        {
          measurementMode: surface.measurementMode,
          width: surface.width?.toString() ?? null,
          height: surface.height?.toString() ?? null,
          length: surface.length?.toString() ?? null,
          count: surface.count,
          manualQuantity: surface.manualQuantity?.toString() ?? null,
        },
        surface.deductions.map((deduction) => ({
          width: deduction.width.toString(),
          height: deduction.height.toString(),
          count: deduction.count,
        })),
      )
    } catch {
      throw InspectionError.deductionExceedsGross()
    }

    await tx.inspectionSurface.update({
      where: { id: surfaceId },
      data: {
        grossQuantity: quantities.grossQuantity,
        deductionQuantity: quantities.deductionQuantity,
        netQuantity: quantities.netQuantity,
        unit: quantities.unit,
      },
    })
  }
}
