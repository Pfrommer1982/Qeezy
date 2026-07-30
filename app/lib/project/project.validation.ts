import { ProjectError } from '~/lib/project/project.errors'
import type {
  CreateProjectInput,
  ProjectListQuery,
  ProjectSort,
  ProjectStatus,
  ProjectWorkType,
  UpdateProjectInput,
} from '~/types/project'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const COUNTRY_PATTERN = /^[A-Z]{2}$/
const PROJECT_ID_PATTERN = /^[a-z0-9_]{8,64}$/i
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const FIELD_MAX_LENGTHS = {
  title: 200,
  description: 5000,
  siteStreet: 200,
  siteHouseNumber: 20,
  siteHouseNumberAddition: 20,
  sitePostalCode: 20,
  siteCity: 100,
  siteCountry: 2,
  contactName: 200,
  contactEmail: 320,
  contactPhone: 50,
  internalNotes: 5000,
  search: 200,
} as const

export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 100
export const MIN_SEARCH_LENGTH = 2

const PROJECT_STATUSES = new Set<ProjectStatus>([
  'DRAFT',
  'INTAKE',
  'INSPECTION_PENDING',
  'READY_FOR_ESTIMATE',
  'QUOTED',
  'WON',
  'LOST',
  'COMPLETED',
  'CANCELLED',
])

const PROJECT_WORK_TYPES = new Set<ProjectWorkType>(['INTERIOR', 'EXTERIOR', 'BOTH'])

const FORBIDDEN_CREATE_FIELDS = new Set([
  'id',
  'companyId',
  'reference',
  'status',
  'archivedAt',
  'createdAt',
  'updatedAt',
])

const FORBIDDEN_UPDATE_FIELDS = new Set([
  'id',
  'companyId',
  'customerId',
  'reference',
  'status',
  'archivedAt',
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

function rejectControlCharacters(value: string, fieldName: string): string {
  if (containsControlCharacters(value)) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', `${fieldName} contains invalid characters.`)
  }
  return value
}

function normalizeOptionalString(
  value: unknown,
  fieldName: string,
  maxLength: number,
): string | null {
  if (value === null || value === undefined) {
    return null
  }
  if (typeof value !== 'string') {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', `${fieldName} must be a string.`)
  }
  const trimmed = rejectControlCharacters(value.trim(), fieldName)
  if (!trimmed) {
    return null
  }
  if (trimmed.length > maxLength) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', `${fieldName} is too long.`)
  }
  return trimmed
}

function requireNonEmptyString(value: unknown, fieldName: string, maxLength: number): string {
  const normalized = normalizeOptionalString(value, fieldName, maxLength)
  if (!normalized) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', `${fieldName} is required.`)
  }
  return normalized
}

function rejectForbiddenFields(body: Record<string, unknown>, forbidden: Set<string>): void {
  for (const key of Object.keys(body)) {
    if (forbidden.has(key)) {
      throw new ProjectError('PROJECT_VALIDATION_ERROR', `${key} cannot be set directly.`)
    }
  }
}

export function normalizeCountry(value: unknown): string {
  const country = requireNonEmptyString(value, 'siteCountry', FIELD_MAX_LENGTHS.siteCountry).toUpperCase()
  if (!COUNTRY_PATTERN.test(country)) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', 'siteCountry must be a two-letter ISO code.')
  }
  return country
}

export function normalizeEmail(value: unknown): string | null {
  const email = normalizeOptionalString(value, 'contactEmail', FIELD_MAX_LENGTHS.contactEmail)
  if (!email) {
    return null
  }
  const lower = email.toLowerCase()
  if (!EMAIL_PATTERN.test(lower)) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', 'contactEmail is invalid.')
  }
  return lower
}

export function normalizeDutchPostalCode(value: string | null): string | null {
  if (!value) {
    return null
  }
  const compact = value.replace(/\s+/g, '').toUpperCase()
  if (/^\d{4}[A-Z]{2}$/.test(compact)) {
    return `${compact.slice(0, 4)} ${compact.slice(4)}`
  }
  return value
}

function normalizeWorkType(value: unknown): ProjectWorkType | null {
  if (value === null || value === undefined || value === '') {
    return null
  }
  if (typeof value !== 'string' || !PROJECT_WORK_TYPES.has(value as ProjectWorkType)) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', 'workType is invalid.')
  }
  return value as ProjectWorkType
}

function normalizeDate(value: unknown, fieldName: string): Date | null {
  if (value === null || value === undefined || value === '') {
    return null
  }
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', `${fieldName} must be YYYY-MM-DD.`)
  }
  const parsed = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(parsed.getTime())) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', `${fieldName} is invalid.`)
  }
  return parsed
}

function assertDateOrder(start: Date | null, end: Date | null): void {
  if (start && end && end < start) {
    throw new ProjectError(
      'PROJECT_VALIDATION_ERROR',
      'desiredCompletionDate cannot be before desiredStartDate.',
    )
  }
}

export function validateProjectId(id: unknown): string {
  if (typeof id !== 'string' || !PROJECT_ID_PATTERN.test(id)) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', 'project id is invalid.')
  }
  return id
}

export function validateCreateProjectInput(body: Record<string, unknown>): CreateProjectInput {
  rejectForbiddenFields(body, FORBIDDEN_CREATE_FIELDS)

  const customerId = requireNonEmptyString(body.customerId, 'customerId', 64)
  if (!PROJECT_ID_PATTERN.test(customerId)) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', 'customerId is invalid.')
  }

  const desiredStartDate = normalizeDate(body.desiredStartDate, 'desiredStartDate')
  const desiredCompletionDate = normalizeDate(body.desiredCompletionDate, 'desiredCompletionDate')
  assertDateOrder(desiredStartDate, desiredCompletionDate)

  return {
    customerId,
    title: requireNonEmptyString(body.title, 'title', FIELD_MAX_LENGTHS.title),
    description: normalizeOptionalString(body.description, 'description', FIELD_MAX_LENGTHS.description),
    workType: normalizeWorkType(body.workType),
    siteStreet: normalizeOptionalString(body.siteStreet, 'siteStreet', FIELD_MAX_LENGTHS.siteStreet),
    siteHouseNumber: normalizeOptionalString(
      body.siteHouseNumber,
      'siteHouseNumber',
      FIELD_MAX_LENGTHS.siteHouseNumber,
    ),
    siteHouseNumberAddition: normalizeOptionalString(
      body.siteHouseNumberAddition,
      'siteHouseNumberAddition',
      FIELD_MAX_LENGTHS.siteHouseNumberAddition,
    ),
    sitePostalCode: normalizeDutchPostalCode(
      normalizeOptionalString(body.sitePostalCode, 'sitePostalCode', FIELD_MAX_LENGTHS.sitePostalCode),
    ),
    siteCity: normalizeOptionalString(body.siteCity, 'siteCity', FIELD_MAX_LENGTHS.siteCity),
    siteCountry: normalizeCountry(body.siteCountry ?? 'NL'),
    contactName: normalizeOptionalString(body.contactName, 'contactName', FIELD_MAX_LENGTHS.contactName),
    contactEmail: normalizeEmail(body.contactEmail),
    contactPhone: normalizeOptionalString(body.contactPhone, 'contactPhone', FIELD_MAX_LENGTHS.contactPhone),
    desiredStartDate: body.desiredStartDate ? String(body.desiredStartDate).slice(0, 10) : null,
    desiredCompletionDate: body.desiredCompletionDate
      ? String(body.desiredCompletionDate).slice(0, 10)
      : null,
    internalNotes: normalizeOptionalString(
      body.internalNotes,
      'internalNotes',
      FIELD_MAX_LENGTHS.internalNotes,
    ),
    useCustomerAddress: body.useCustomerAddress === true,
  }
}

export function validateUpdateProjectInput(body: Record<string, unknown>): UpdateProjectInput {
  rejectForbiddenFields(body, FORBIDDEN_UPDATE_FIELDS)

  const desiredStartDate =
    body.desiredStartDate !== undefined
      ? normalizeDate(body.desiredStartDate, 'desiredStartDate')
      : undefined
  const desiredCompletionDate =
    body.desiredCompletionDate !== undefined
      ? normalizeDate(body.desiredCompletionDate, 'desiredCompletionDate')
      : undefined

  if (desiredStartDate !== undefined || desiredCompletionDate !== undefined) {
    assertDateOrder(desiredStartDate ?? null, desiredCompletionDate ?? null)
  }

  const input: UpdateProjectInput = {}

  if (body.title !== undefined) {
    input.title = requireNonEmptyString(body.title, 'title', FIELD_MAX_LENGTHS.title)
  }
  if (body.description !== undefined) {
    input.description = normalizeOptionalString(body.description, 'description', FIELD_MAX_LENGTHS.description)
  }
  if (body.workType !== undefined) {
    input.workType = normalizeWorkType(body.workType)
  }
  if (body.siteStreet !== undefined) {
    input.siteStreet = normalizeOptionalString(body.siteStreet, 'siteStreet', FIELD_MAX_LENGTHS.siteStreet)
  }
  if (body.siteHouseNumber !== undefined) {
    input.siteHouseNumber = normalizeOptionalString(
      body.siteHouseNumber,
      'siteHouseNumber',
      FIELD_MAX_LENGTHS.siteHouseNumber,
    )
  }
  if (body.siteHouseNumberAddition !== undefined) {
    input.siteHouseNumberAddition = normalizeOptionalString(
      body.siteHouseNumberAddition,
      'siteHouseNumberAddition',
      FIELD_MAX_LENGTHS.siteHouseNumberAddition,
    )
  }
  if (body.sitePostalCode !== undefined) {
    input.sitePostalCode = normalizeDutchPostalCode(
      normalizeOptionalString(body.sitePostalCode, 'sitePostalCode', FIELD_MAX_LENGTHS.sitePostalCode),
    )
  }
  if (body.siteCity !== undefined) {
    input.siteCity = normalizeOptionalString(body.siteCity, 'siteCity', FIELD_MAX_LENGTHS.siteCity)
  }
  if (body.siteCountry !== undefined) {
    input.siteCountry = normalizeCountry(body.siteCountry)
  }
  if (body.contactName !== undefined) {
    input.contactName = normalizeOptionalString(body.contactName, 'contactName', FIELD_MAX_LENGTHS.contactName)
  }
  if (body.contactEmail !== undefined) {
    input.contactEmail = normalizeEmail(body.contactEmail)
  }
  if (body.contactPhone !== undefined) {
    input.contactPhone = normalizeOptionalString(
      body.contactPhone,
      'contactPhone',
      FIELD_MAX_LENGTHS.contactPhone,
    )
  }
  if (body.desiredStartDate !== undefined) {
    input.desiredStartDate = desiredStartDate ? desiredStartDate.toISOString().slice(0, 10) : null
  }
  if (body.desiredCompletionDate !== undefined) {
    input.desiredCompletionDate = desiredCompletionDate
      ? desiredCompletionDate.toISOString().slice(0, 10)
      : null
  }
  if (body.internalNotes !== undefined) {
    input.internalNotes = normalizeOptionalString(
      body.internalNotes,
      'internalNotes',
      FIELD_MAX_LENGTHS.internalNotes,
    )
  }

  return input
}

export function validateProjectStatus(value: unknown): ProjectStatus {
  if (typeof value !== 'string' || !PROJECT_STATUSES.has(value as ProjectStatus)) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', 'status is invalid.')
  }
  return value as ProjectStatus
}

export function parseProjectListQuery(query: Record<string, unknown>): ProjectListQuery {
  const archivedRaw = query.archived
  let archivedFilter: ProjectListQuery['archivedFilter'] = 'active'
  if (archivedRaw === 'true' || archivedRaw === true || archivedRaw === 'archived') {
    archivedFilter = 'archived'
  } else if (archivedRaw === 'all') {
    archivedFilter = 'all'
  }

  let search: string | undefined
  if (typeof query.search === 'string') {
    const trimmed = query.search.trim()
    if (trimmed.length > FIELD_MAX_LENGTHS.search) {
      throw new ProjectError('PROJECT_VALIDATION_ERROR', 'search query is too long.')
    }
    if (trimmed.length >= MIN_SEARCH_LENGTH) {
      search = trimmed
    }
  }

  let status: ProjectStatus | undefined
  if (typeof query.status === 'string' && query.status) {
    status = validateProjectStatus(query.status)
  }

  let customerId: string | undefined
  if (typeof query.customerId === 'string' && query.customerId) {
    customerId = validateProjectId(query.customerId)
  }

  const page = parsePositiveInt(query.page, 1, 'page')
  const pageSize = Math.min(parsePositiveInt(query.pageSize, DEFAULT_PAGE_SIZE, 'pageSize'), MAX_PAGE_SIZE)
  const sort = parseSort(query.sort)

  return {
    search,
    status,
    customerId,
    archivedFilter,
    page,
    pageSize,
    sort,
  }
}

function parsePositiveInt(value: unknown, fallback: number, fieldName: string): number {
  if (value === undefined || value === null || value === '') {
    return fallback
  }
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new ProjectError('PROJECT_VALIDATION_ERROR', `${fieldName} must be a positive integer.`)
  }
  return parsed
}

function parseSort(value: unknown): ProjectSort {
  if (
    value === 'oldest' ||
    value === 'reference_asc' ||
    value === 'reference_desc' ||
    value === 'title_asc' ||
    value === 'title_desc'
  ) {
    return value
  }
  return 'newest'
}

export function formatProjectReference(year: number, sequence: number): string {
  return `PRJ-${year}-${String(sequence).padStart(6, '0')}`
}
