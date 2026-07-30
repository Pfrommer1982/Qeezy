import { CustomerType as PrismaCustomerType } from '~/generated/prisma/client'
import type { PrismaClient } from '~/lib/db/create-prisma-client'
import type { CustomerPort } from '~/lib/customer/customer.port'
import { mapPrismaCustomer as toCustomer } from '~/lib/customer/customer.port'
import type { CustomerListQuery, CustomerSort } from '~/types/customer'

export class PrismaCustomerAdapter implements CustomerPort {
  private readonly prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  async listForCompany(companyId: string, query: CustomerListQuery) {
    const where = buildListWhere(companyId, query)
    const orderBy = buildOrderBy(query.sort)
    const skip = (query.page - 1) * query.pageSize

    const [total, records] = await this.prisma.$transaction([
      this.prisma.customer.count({ where }),
      this.prisma.customer.findMany({
        where,
        orderBy,
        skip,
        take: query.pageSize,
      }),
    ])

    const totalPages = total === 0 ? 0 : Math.ceil(total / query.pageSize)

    return {
      items: records.map(toCustomer),
      total,
      page: query.page,
      pageSize: query.pageSize,
      totalPages,
    }
  }

  findByIdForCompany(companyId: string, customerId: string) {
    return this.prisma.customer
      .findFirst({ where: { id: customerId, companyId } })
      .then((record) => (record ? toCustomer(record) : null))
  }

  createForCompany(companyId: string, input: Parameters<CustomerPort['createForCompany']>[1]) {
    return this.prisma.customer
      .create({
        data: {
          companyId,
          type: input.type as PrismaCustomerType,
          displayName: input.displayName,
          firstName: input.firstName ?? null,
          lastName: input.lastName ?? null,
          companyName: input.companyName ?? null,
          email: input.email ?? null,
          phone: input.phone ?? null,
          secondaryPhone: input.secondaryPhone ?? null,
          street: input.street ?? null,
          houseNumber: input.houseNumber ?? null,
          houseNumberAddition: input.houseNumberAddition ?? null,
          postalCode: input.postalCode ?? null,
          city: input.city ?? null,
          country: input.country,
          notes: input.notes ?? null,
        },
      })
      .then(toCustomer)
  }

  async updateForCompany(
    companyId: string,
    customerId: string,
    input: Parameters<CustomerPort['updateForCompany']>[2],
  ) {
    const existing = await this.findByIdForCompany(companyId, customerId)
    if (!existing) {
      return null
    }

    const updated = await this.prisma.customer.update({
      where: { id: customerId },
      data: {
        type: input.type ? (input.type as PrismaCustomerType) : undefined,
        displayName: input.displayName,
        firstName: input.firstName,
        lastName: input.lastName,
        companyName: input.companyName,
        email: input.email,
        phone: input.phone,
        secondaryPhone: input.secondaryPhone,
        street: input.street,
        houseNumber: input.houseNumber,
        houseNumberAddition: input.houseNumberAddition,
        postalCode: input.postalCode,
        city: input.city,
        country: input.country,
        notes: input.notes,
      },
    })
    return toCustomer(updated)
  }

  async archiveForCompany(companyId: string, customerId: string) {
    const existing = await this.findByIdForCompany(companyId, customerId)
    if (!existing) {
      return null
    }

    if (existing.archivedAt) {
      return existing
    }

    const updated = await this.prisma.customer.update({
      where: { id: customerId },
      data: { archivedAt: new Date() },
    })
    return toCustomer(updated)
  }

  async restoreForCompany(companyId: string, customerId: string) {
    const existing = await this.findByIdForCompany(companyId, customerId)
    if (!existing) {
      return null
    }

    if (!existing.archivedAt) {
      return existing
    }

    const updated = await this.prisma.customer.update({
      where: { id: customerId },
      data: { archivedAt: null },
    })
    return toCustomer(updated)
  }
}

function buildListWhere(companyId: string, query: CustomerListQuery) {
  const baseWhere: Record<string, unknown> = { companyId }

  if (query.archivedFilter === 'active') {
    baseWhere.archivedAt = null
  } else if (query.archivedFilter === 'archived') {
    baseWhere.archivedAt = { not: null }
  }

  if (!query.search) {
    return baseWhere
  }

  const search = query.search
  return {
    ...baseWhere,
    OR: [
      { displayName: { contains: search, mode: 'insensitive' as const } },
      { companyName: { contains: search, mode: 'insensitive' as const } },
      { firstName: { contains: search, mode: 'insensitive' as const } },
      { lastName: { contains: search, mode: 'insensitive' as const } },
      { email: { contains: search, mode: 'insensitive' as const } },
      { phone: { contains: search, mode: 'insensitive' as const } },
      { secondaryPhone: { contains: search, mode: 'insensitive' as const } },
      { city: { contains: search, mode: 'insensitive' as const } },
      { postalCode: { contains: search, mode: 'insensitive' as const } },
    ],
  }
}

function buildOrderBy(sort: CustomerSort) {
  switch (sort) {
    case 'name_desc':
      return { displayName: 'desc' as const }
    case 'newest':
      return { createdAt: 'desc' as const }
    case 'oldest':
      return { createdAt: 'asc' as const }
    case 'name_asc':
    default:
      return { displayName: 'asc' as const }
  }
}
