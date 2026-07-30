import { computeDisplayName, parseCustomerListQuery } from '~/lib/customer/customer.validation'
import type {
  CreateCustomerInput,
  CustomerListQuery,
  CustomerListResponse,
  CustomerResponse,
  UpdateCustomerInput,
} from '~/types/customer'
import { toCustomerListResponse, toCustomerResponse } from '~/types/customer'
import type { Customer } from '~/types/customer'

const e2eCustomers = new Map<string, Customer>()

function now(): Date {
  return new Date('2026-07-30T12:00:00.000Z')
}

function seedE2eCustomers(): void {
  if (e2eCustomers.size > 0) {
    return
  }

  const base = now()
  const items: Customer[] = [
    {
      id: 'cl_e2e_customer_private01',
      companyId: 'e2e-company-id',
      type: 'PRIVATE',
      displayName: 'Jan de Vries',
      firstName: 'Jan',
      lastName: 'de Vries',
      companyName: null,
      email: 'jan@example.nl',
      phone: '+31 6 11111111',
      secondaryPhone: null,
      street: 'Keizersgracht',
      houseNumber: '10',
      houseNumberAddition: null,
      postalCode: '1015 AA',
      city: 'Amsterdam',
      country: 'NL',
      notes: null,
      archivedAt: null,
      createdAt: base,
      updatedAt: base,
    },
  ]

  for (const customer of items) {
    e2eCustomers.set(customer.id, customer)
  }
}

function toResponse(customer: Customer): CustomerResponse {
  return toCustomerResponse(customer)
}

export function parseE2eCustomerListQuery(query: Record<string, unknown>): CustomerListQuery {
  return parseCustomerListQuery(query)
}

export function getE2eMockCustomerListResponse(query: CustomerListQuery): CustomerListResponse {
  seedE2eCustomers()

  let items = [...e2eCustomers.values()]

  if (query.archivedFilter === 'active') {
    items = items.filter((item) => !item.archivedAt)
  } else if (query.archivedFilter === 'archived') {
    items = items.filter((item) => item.archivedAt)
  }

  if (query.search) {
    const term = query.search.toLowerCase()
    items = items.filter((item) =>
      [
        item.displayName,
        item.companyName,
        item.firstName,
        item.lastName,
        item.email,
        item.phone,
        item.city,
        item.postalCode,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(term)),
    )
  }

  items.sort((a, b) => {
    switch (query.sort) {
      case 'name_desc':
        return b.displayName.localeCompare(a.displayName)
      case 'newest':
        return b.createdAt.getTime() - a.createdAt.getTime()
      case 'oldest':
        return a.createdAt.getTime() - b.createdAt.getTime()
      default:
        return a.displayName.localeCompare(b.displayName)
    }
  })

  const total = items.length
  const start = (query.page - 1) * query.pageSize
  const paged = items.slice(start, start + query.pageSize)

  return toCustomerListResponse({
    items: paged,
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
  })
}

export function getE2eMockCustomerById(id: string): CustomerResponse | null {
  seedE2eCustomers()
  const customer = e2eCustomers.get(id)
  return customer ? toResponse(customer) : null
}

export function createE2eMockCustomer(input: CreateCustomerInput): CustomerResponse {
  seedE2eCustomers()
  const timestamp = now()
  const id = `cl_e2e_customer_${String(e2eCustomers.size + 1).padStart(2, '0')}`
  const displayName = computeDisplayName(input)

  const customer: Customer = {
    id,
    companyId: 'e2e-company-id',
    type: input.type,
    displayName,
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
    archivedAt: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  e2eCustomers.set(id, customer)
  return toResponse(customer)
}

export function updateE2eMockCustomer(
  id: string,
  input: UpdateCustomerInput,
): CustomerResponse | null {
  seedE2eCustomers()
  const existing = e2eCustomers.get(id)
  if (!existing) {
    return null
  }

  const merged = {
    type: input.type ?? existing.type,
    firstName: input.firstName !== undefined ? input.firstName : existing.firstName,
    lastName: input.lastName !== undefined ? input.lastName : existing.lastName,
    companyName: input.companyName !== undefined ? input.companyName : existing.companyName,
  }

  const updated: Customer = {
    ...existing,
    type: merged.type,
    firstName: merged.firstName,
    lastName: merged.lastName,
    companyName: merged.companyName,
    displayName: computeDisplayName(merged),
    email: input.email !== undefined ? input.email : existing.email,
    phone: input.phone !== undefined ? input.phone : existing.phone,
    secondaryPhone: input.secondaryPhone !== undefined ? input.secondaryPhone : existing.secondaryPhone,
    street: input.street !== undefined ? input.street : existing.street,
    houseNumber: input.houseNumber !== undefined ? input.houseNumber : existing.houseNumber,
    houseNumberAddition:
      input.houseNumberAddition !== undefined ? input.houseNumberAddition : existing.houseNumberAddition,
    postalCode: input.postalCode !== undefined ? input.postalCode : existing.postalCode,
    city: input.city !== undefined ? input.city : existing.city,
    country: input.country ?? existing.country,
    notes: input.notes !== undefined ? input.notes : existing.notes,
    updatedAt: now(),
  }

  e2eCustomers.set(id, updated)
  return toResponse(updated)
}

export function archiveE2eMockCustomer(id: string): CustomerResponse | null {
  seedE2eCustomers()
  const existing = e2eCustomers.get(id)
  if (!existing) {
    return null
  }

  const archived = {
    ...existing,
    archivedAt: existing.archivedAt ?? now(),
    updatedAt: now(),
  }
  e2eCustomers.set(id, archived)
  return toResponse(archived)
}

export function restoreE2eMockCustomer(id: string): CustomerResponse | null {
  seedE2eCustomers()
  const existing = e2eCustomers.get(id)
  if (!existing) {
    return null
  }

  const restored = {
    ...existing,
    archivedAt: null,
    updatedAt: now(),
  }
  e2eCustomers.set(id, restored)
  return toResponse(restored)
}

export function resetE2eCustomersForTests(): void {
  e2eCustomers.clear()
}
