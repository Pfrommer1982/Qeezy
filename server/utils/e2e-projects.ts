import { canTransitionProjectStatus } from '~/lib/project/project.status-transitions'
import {
  formatProjectReference,
  parseProjectListQuery,
} from '~/lib/project/project.validation'
import { ProjectError } from '~/lib/project/project.errors'
import type {
  CreateProjectInput,
  ProjectListItem,
  ProjectListQuery,
  ProjectListResponse,
  ProjectResponse,
  ProjectStatus,
  UpdateProjectInput,
} from '~/types/project'
import { toProjectListResponse, toProjectResponse } from '~/types/project'
import { getE2eMockCustomerById } from './e2e-customers'

const e2eProjects = new Map<string, ProjectListItem>()
const e2eReferenceCounters = new Map<string, number>()

function now(): Date {
  return new Date('2026-07-30T12:00:00.000Z')
}

function seedE2eProjects(): void {
  if (e2eProjects.size > 0) {
    return
  }

  const base = now()
  const items: ProjectListItem[] = [
    {
      id: 'cl_e2e_project_private01',
      companyId: 'e2e-company-id',
      customerId: 'cl_e2e_customer_private01',
      reference: 'PRJ-2026-000001',
      title: 'Buitenschilderwerk',
      description: 'E2E seed project',
      status: 'DRAFT',
      workType: 'EXTERIOR',
      siteStreet: 'Keizersgracht',
      siteHouseNumber: '10',
      siteHouseNumberAddition: null,
      sitePostalCode: '1015 AA',
      siteCity: 'Amsterdam',
      siteCountry: 'NL',
      contactName: null,
      contactEmail: null,
      contactPhone: null,
      desiredStartDate: null,
      desiredCompletionDate: null,
      internalNotes: null,
      archivedAt: null,
      createdAt: base,
      updatedAt: base,
      customerDisplayName: 'Jan de Vries',
    },
  ]

  for (const project of items) {
    e2eProjects.set(project.id, project)
  }
  e2eReferenceCounters.set('e2e-company-id:2026', 1)
}

function allocateE2eReference(): string {
  const year = 2026
  const key = `e2e-company-id:${year}`
  const next = (e2eReferenceCounters.get(key) ?? 0) + 1
  e2eReferenceCounters.set(key, next)
  return formatProjectReference(year, next)
}

function filterProjects(query: ProjectListQuery, customerId?: string): ProjectListItem[] {
  seedE2eProjects()
  let items = [...e2eProjects.values()]

  if (customerId) {
    items = items.filter((item) => item.customerId === customerId)
  }

  if (query.archivedFilter === 'active') {
    items = items.filter((item) => !item.archivedAt)
  } else if (query.archivedFilter === 'archived') {
    items = items.filter((item) => item.archivedAt)
  }

  if (query.status) {
    items = items.filter((item) => item.status === query.status)
  }

  if (query.customerId) {
    items = items.filter((item) => item.customerId === query.customerId)
  }

  if (query.search) {
    const term = query.search.toLowerCase()
    items = items.filter((item) =>
      [
        item.reference,
        item.title,
        item.siteCity,
        item.sitePostalCode,
        item.customerDisplayName,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(term)),
    )
  }

  items.sort((a, b) => {
    switch (query.sort) {
      case 'oldest':
        return a.createdAt.getTime() - b.createdAt.getTime()
      case 'reference_asc':
        return a.reference.localeCompare(b.reference)
      case 'reference_desc':
        return b.reference.localeCompare(a.reference)
      case 'title_asc':
        return a.title.localeCompare(b.title)
      case 'title_desc':
        return b.title.localeCompare(a.title)
      default:
        return b.createdAt.getTime() - a.createdAt.getTime()
    }
  })

  return items
}

function paginate(items: ProjectListItem[], query: ProjectListQuery) {
  const total = items.length
  const start = (query.page - 1) * query.pageSize
  const paged = items.slice(start, start + query.pageSize)
  return {
    items: paged,
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
  }
}

export function parseE2eProjectListQuery(query: Record<string, unknown>): ProjectListQuery {
  return parseProjectListQuery(query)
}

export function getE2eMockProjectListResponse(query: ProjectListQuery): ProjectListResponse {
  return toProjectListResponse(paginate(filterProjects(query), query))
}

export function getE2eMockProjectsForCustomer(
  customerId: string,
  query: ProjectListQuery,
): ProjectListResponse {
  return toProjectListResponse(paginate(filterProjects(query, customerId), query))
}

export function getE2eMockProjectById(id: string): ProjectResponse | null {
  seedE2eProjects()
  const project = e2eProjects.get(id)
  return project ? toProjectResponse(project) : null
}

export function createE2eMockProject(input: CreateProjectInput): ProjectResponse {
  seedE2eProjects()

  const customer = getE2eMockCustomerById(input.customerId)
  if (!customer) {
    throw new ProjectError('PROJECT_CUSTOMER_NOT_FOUND', 'Customer not found.')
  }
  if (customer.archivedAt) {
    throw new ProjectError('PROJECT_CUSTOMER_ARCHIVED', 'Cannot create project for archived customer.')
  }

  const timestamp = now()
  const id = `cl_e2e_project_${String(e2eProjects.size + 1).padStart(2, '0')}`
  const reference = allocateE2eReference()

  const site = input.useCustomerAddress
    ? {
        siteStreet: customer.street,
        siteHouseNumber: customer.houseNumber,
        siteHouseNumberAddition: customer.houseNumberAddition,
        sitePostalCode: customer.postalCode,
        siteCity: customer.city,
        siteCountry: customer.country,
      }
    : {
        siteStreet: input.siteStreet ?? null,
        siteHouseNumber: input.siteHouseNumber ?? null,
        siteHouseNumberAddition: input.siteHouseNumberAddition ?? null,
        sitePostalCode: input.sitePostalCode ?? null,
        siteCity: input.siteCity ?? null,
        siteCountry: input.siteCountry,
      }

  const project: ProjectListItem = {
    id,
    companyId: 'e2e-company-id',
    customerId: input.customerId,
    reference,
    title: input.title,
    description: input.description ?? null,
    status: 'DRAFT',
    workType: input.workType ?? null,
    ...site,
    contactName: input.contactName ?? null,
    contactEmail: input.contactEmail ?? null,
    contactPhone: input.contactPhone ?? null,
    desiredStartDate: input.desiredStartDate ? new Date(input.desiredStartDate) : null,
    desiredCompletionDate: input.desiredCompletionDate ? new Date(input.desiredCompletionDate) : null,
    internalNotes: input.internalNotes ?? null,
    archivedAt: null,
    createdAt: timestamp,
    updatedAt: timestamp,
    customerDisplayName: customer.displayName,
  }

  e2eProjects.set(id, project)
  return toProjectResponse(project)
}

export function updateE2eMockProject(
  id: string,
  input: UpdateProjectInput,
): ProjectResponse | null {
  seedE2eProjects()
  const existing = e2eProjects.get(id)
  if (!existing) {
    return null
  }

  const updated: ProjectListItem = {
    ...existing,
    title: input.title ?? existing.title,
    description: input.description !== undefined ? input.description : existing.description,
    workType: input.workType !== undefined ? input.workType : existing.workType,
    siteStreet: input.siteStreet !== undefined ? input.siteStreet : existing.siteStreet,
    siteHouseNumber:
      input.siteHouseNumber !== undefined ? input.siteHouseNumber : existing.siteHouseNumber,
    siteHouseNumberAddition:
      input.siteHouseNumberAddition !== undefined
        ? input.siteHouseNumberAddition
        : existing.siteHouseNumberAddition,
    sitePostalCode: input.sitePostalCode !== undefined ? input.sitePostalCode : existing.sitePostalCode,
    siteCity: input.siteCity !== undefined ? input.siteCity : existing.siteCity,
    siteCountry: input.siteCountry ?? existing.siteCountry,
    contactName: input.contactName !== undefined ? input.contactName : existing.contactName,
    contactEmail: input.contactEmail !== undefined ? input.contactEmail : existing.contactEmail,
    contactPhone: input.contactPhone !== undefined ? input.contactPhone : existing.contactPhone,
    desiredStartDate:
      input.desiredStartDate !== undefined
        ? input.desiredStartDate
          ? new Date(input.desiredStartDate)
          : null
        : existing.desiredStartDate,
    desiredCompletionDate:
      input.desiredCompletionDate !== undefined
        ? input.desiredCompletionDate
          ? new Date(input.desiredCompletionDate)
          : null
        : existing.desiredCompletionDate,
    internalNotes: input.internalNotes !== undefined ? input.internalNotes : existing.internalNotes,
    updatedAt: now(),
  }

  e2eProjects.set(id, updated)
  return toProjectResponse(updated)
}

export function transitionE2eMockProjectStatus(
  id: string,
  status: ProjectStatus,
): ProjectResponse | null {
  seedE2eProjects()
  const existing = e2eProjects.get(id)
  if (!existing) {
    return null
  }

  if (!canTransitionProjectStatus(existing.status, status)) {
    throw new ProjectError(
      'PROJECT_STATUS_TRANSITION_INVALID',
      `Cannot transition from ${existing.status} to ${status}.`,
    )
  }

  const updated = { ...existing, status, updatedAt: now() }
  e2eProjects.set(id, updated)
  return toProjectResponse(updated)
}

export function archiveE2eMockProject(id: string): ProjectResponse | null {
  seedE2eProjects()
  const existing = e2eProjects.get(id)
  if (!existing) {
    return null
  }

  const archived = { ...existing, archivedAt: existing.archivedAt ?? now(), updatedAt: now() }
  e2eProjects.set(id, archived)
  return toProjectResponse(archived)
}

export function restoreE2eMockProject(id: string): ProjectResponse | null {
  seedE2eProjects()
  const existing = e2eProjects.get(id)
  if (!existing) {
    return null
  }

  const restored = { ...existing, archivedAt: null, updatedAt: now() }
  e2eProjects.set(id, restored)
  return toProjectResponse(restored)
}

export function resetE2eProjectsForTests(): void {
  e2eProjects.clear()
  e2eReferenceCounters.clear()
}
