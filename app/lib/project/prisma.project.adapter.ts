import {
  ProjectStatus as PrismaProjectStatus,
  ProjectWorkType as PrismaProjectWorkType,
} from '~/generated/prisma/client'
import type { PrismaClient } from '~/lib/db/create-prisma-client'
import type { ProjectPort } from '~/lib/project/project.port'
import { mapPrismaProject } from '~/lib/project/project.port'
import { formatProjectReference } from '~/lib/project/project.validation'
import type { ProjectListQuery, ProjectSort } from '~/types/project'

const customerSelect = { select: { displayName: true } } as const

export class PrismaProjectAdapter implements ProjectPort {
  private readonly prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  async listForCompany(companyId: string, query: ProjectListQuery) {
    return this.listWithWhere(companyId, buildListWhere(companyId, query), query)
  }

  async listForCustomerForCompany(
    companyId: string,
    customerId: string,
    query: ProjectListQuery,
  ) {
    const where = {
      ...buildListWhere(companyId, query),
      customerId,
    }
    return this.listWithWhere(companyId, where, query)
  }

  private async listWithWhere(
    companyId: string,
    where: Record<string, unknown>,
    query: ProjectListQuery,
  ) {
    const orderBy = buildOrderBy(query.sort)
    const skip = (query.page - 1) * query.pageSize

    const [total, records] = await this.prisma.$transaction([
      this.prisma.project.count({ where }),
      this.prisma.project.findMany({
        where,
        orderBy,
        skip,
        take: query.pageSize,
        include: { customer: customerSelect },
      }),
    ])

    const totalPages = total === 0 ? 0 : Math.ceil(total / query.pageSize)

    return {
      items: records.map(mapPrismaProject),
      total,
      page: query.page,
      pageSize: query.pageSize,
      totalPages,
    }
  }

  findByIdForCompany(companyId: string, projectId: string) {
    return this.prisma.project
      .findFirst({
        where: { id: projectId, companyId },
        include: { customer: customerSelect },
      })
      .then((record) => (record ? mapPrismaProject(record) : null))
  }

  async allocateReferenceForCompany(companyId: string, year: number): Promise<string> {
    return this.prisma.$transaction(async (tx) => {
      await tx.projectReferenceCounter.upsert({
        where: { companyId_year: { companyId, year } },
        create: { companyId, year, lastValue: 1 },
        update: { lastValue: { increment: 1 } },
      })

      const counter = await tx.projectReferenceCounter.findUniqueOrThrow({
        where: { companyId_year: { companyId, year } },
      })

      return formatProjectReference(year, counter.lastValue)
    })
  }

  async createForCompany(
    companyId: string,
    input: Parameters<ProjectPort['createForCompany']>[1],
  ) {
    const record = await this.prisma.project.create({
      data: {
        companyId,
        customerId: input.customerId,
        reference: input.reference,
        title: input.title,
        description: input.description ?? null,
        workType: input.workType ? (input.workType as PrismaProjectWorkType) : null,
        siteStreet: input.siteStreet ?? null,
        siteHouseNumber: input.siteHouseNumber ?? null,
        siteHouseNumberAddition: input.siteHouseNumberAddition ?? null,
        sitePostalCode: input.sitePostalCode ?? null,
        siteCity: input.siteCity ?? null,
        siteCountry: input.siteCountry,
        contactName: input.contactName ?? null,
        contactEmail: input.contactEmail ?? null,
        contactPhone: input.contactPhone ?? null,
        desiredStartDate: input.desiredStartDate ? new Date(input.desiredStartDate) : null,
        desiredCompletionDate: input.desiredCompletionDate
          ? new Date(input.desiredCompletionDate)
          : null,
        internalNotes: input.internalNotes ?? null,
        status: PrismaProjectStatus.DRAFT,
      },
      include: { customer: customerSelect },
    })
    return mapPrismaProject(record)
  }

  async updateForCompany(
    companyId: string,
    projectId: string,
    input: Parameters<ProjectPort['updateForCompany']>[2],
  ) {
    const existing = await this.findByIdForCompany(companyId, projectId)
    if (!existing) {
      return null
    }

    const record = await this.prisma.project.update({
      where: { id: projectId },
      data: {
        title: input.title,
        description: input.description,
        workType:
          input.workType !== undefined
            ? input.workType
              ? (input.workType as PrismaProjectWorkType)
              : null
            : undefined,
        siteStreet: input.siteStreet,
        siteHouseNumber: input.siteHouseNumber,
        siteHouseNumberAddition: input.siteHouseNumberAddition,
        sitePostalCode: input.sitePostalCode,
        siteCity: input.siteCity,
        siteCountry: input.siteCountry,
        contactName: input.contactName,
        contactEmail: input.contactEmail,
        contactPhone: input.contactPhone,
        desiredStartDate:
          input.desiredStartDate !== undefined
            ? input.desiredStartDate
              ? new Date(input.desiredStartDate)
              : null
            : undefined,
        desiredCompletionDate:
          input.desiredCompletionDate !== undefined
            ? input.desiredCompletionDate
              ? new Date(input.desiredCompletionDate)
              : null
            : undefined,
        internalNotes: input.internalNotes,
      },
      include: { customer: customerSelect },
    })
    return mapPrismaProject(record)
  }

  async transitionStatusForCompany(
    companyId: string,
    projectId: string,
    status: Parameters<ProjectPort['transitionStatusForCompany']>[2],
  ) {
    const existing = await this.findByIdForCompany(companyId, projectId)
    if (!existing) {
      return null
    }

    const record = await this.prisma.project.update({
      where: { id: projectId },
      data: { status: status as PrismaProjectStatus },
      include: { customer: customerSelect },
    })
    return mapPrismaProject(record)
  }

  async archiveForCompany(companyId: string, projectId: string) {
    const existing = await this.findByIdForCompany(companyId, projectId)
    if (!existing) {
      return null
    }

    const record = await this.prisma.project.update({
      where: { id: projectId },
      data: {
        archivedAt: existing.archivedAt ?? new Date(),
      },
      include: { customer: customerSelect },
    })
    return mapPrismaProject(record)
  }

  async restoreForCompany(companyId: string, projectId: string) {
    const existing = await this.findByIdForCompany(companyId, projectId)
    if (!existing) {
      return null
    }

    const record = await this.prisma.project.update({
      where: { id: projectId },
      data: { archivedAt: null },
      include: { customer: customerSelect },
    })
    return mapPrismaProject(record)
  }
}

function buildListWhere(companyId: string, query: ProjectListQuery) {
  const where: Record<string, unknown> = { companyId }

  if (query.archivedFilter === 'active') {
    where.archivedAt = null
  } else if (query.archivedFilter === 'archived') {
    where.archivedAt = { not: null }
  }

  if (query.status) {
    where.status = query.status
  }

  if (query.customerId) {
    where.customerId = query.customerId
  }

  if (query.search) {
    where.OR = [
      { reference: { contains: query.search, mode: 'insensitive' } },
      { title: { contains: query.search, mode: 'insensitive' } },
      { siteCity: { contains: query.search, mode: 'insensitive' } },
      { sitePostalCode: { contains: query.search, mode: 'insensitive' } },
      { customer: { displayName: { contains: query.search, mode: 'insensitive' } } },
    ]
  }

  return where
}

function buildOrderBy(sort: ProjectSort) {
  switch (sort) {
    case 'oldest':
      return [{ createdAt: 'asc' as const }, { id: 'asc' as const }]
    case 'reference_asc':
      return [{ reference: 'asc' as const }, { id: 'asc' as const }]
    case 'reference_desc':
      return [{ reference: 'desc' as const }, { id: 'desc' as const }]
    case 'title_asc':
      return [{ title: 'asc' as const }, { id: 'asc' as const }]
    case 'title_desc':
      return [{ title: 'desc' as const }, { id: 'desc' as const }]
    default:
      return [{ createdAt: 'desc' as const }, { id: 'desc' as const }]
  }
}
