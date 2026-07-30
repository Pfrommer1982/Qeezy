export type ProjectStatus =
  | 'DRAFT'
  | 'INTAKE'
  | 'INSPECTION_PENDING'
  | 'READY_FOR_ESTIMATE'
  | 'QUOTED'
  | 'WON'
  | 'LOST'
  | 'COMPLETED'
  | 'CANCELLED'

export type ProjectWorkType = 'INTERIOR' | 'EXTERIOR' | 'BOTH'

export type ProjectSort =
  | 'newest'
  | 'oldest'
  | 'reference_asc'
  | 'reference_desc'
  | 'title_asc'
  | 'title_desc'

export interface Project {
  id: string
  companyId: string
  customerId: string
  reference: string
  title: string
  description: string | null
  status: ProjectStatus
  workType: ProjectWorkType | null
  siteStreet: string | null
  siteHouseNumber: string | null
  siteHouseNumberAddition: string | null
  sitePostalCode: string | null
  siteCity: string | null
  siteCountry: string
  contactName: string | null
  contactEmail: string | null
  contactPhone: string | null
  desiredStartDate: Date | null
  desiredCompletionDate: Date | null
  internalNotes: string | null
  archivedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface ProjectCustomerSummary {
  id: string
  displayName: string
  archivedAt: string | null
}

export interface CreateProjectInput {
  customerId: string
  title: string
  description?: string | null
  workType?: ProjectWorkType | null
  siteStreet?: string | null
  siteHouseNumber?: string | null
  siteHouseNumberAddition?: string | null
  sitePostalCode?: string | null
  siteCity?: string | null
  siteCountry: string
  contactName?: string | null
  contactEmail?: string | null
  contactPhone?: string | null
  desiredStartDate?: string | null
  desiredCompletionDate?: string | null
  internalNotes?: string | null
  useCustomerAddress?: boolean
}

export interface UpdateProjectInput {
  title?: string
  description?: string | null
  workType?: ProjectWorkType | null
  siteStreet?: string | null
  siteHouseNumber?: string | null
  siteHouseNumberAddition?: string | null
  sitePostalCode?: string | null
  siteCity?: string | null
  siteCountry?: string
  contactName?: string | null
  contactEmail?: string | null
  contactPhone?: string | null
  desiredStartDate?: string | null
  desiredCompletionDate?: string | null
  internalNotes?: string | null
}

export interface ProjectListQuery {
  search?: string
  status?: ProjectStatus
  customerId?: string
  archivedFilter: 'active' | 'archived' | 'all'
  page: number
  pageSize: number
  sort: ProjectSort
}

export interface ProjectListResult {
  items: ProjectListItem[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ProjectListItem extends Project {
  customerDisplayName: string
}

export interface ProjectResponse {
  id: string
  customerId: string
  reference: string
  title: string
  description: string | null
  status: ProjectStatus
  workType: ProjectWorkType | null
  siteStreet: string | null
  siteHouseNumber: string | null
  siteHouseNumberAddition: string | null
  sitePostalCode: string | null
  siteCity: string | null
  siteCountry: string
  contactName: string | null
  contactEmail: string | null
  contactPhone: string | null
  desiredStartDate: string | null
  desiredCompletionDate: string | null
  internalNotes: string | null
  archivedAt: string | null
  createdAt: string
  updatedAt: string
  customer: ProjectCustomerSummary
}

export interface ProjectListResponse {
  items: ProjectResponse[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export function toProjectResponse(item: ProjectListItem): ProjectResponse {
  return {
    id: item.id,
    customerId: item.customerId,
    reference: item.reference,
    title: item.title,
    description: item.description,
    status: item.status,
    workType: item.workType,
    siteStreet: item.siteStreet,
    siteHouseNumber: item.siteHouseNumber,
    siteHouseNumberAddition: item.siteHouseNumberAddition,
    sitePostalCode: item.sitePostalCode,
    siteCity: item.siteCity,
    siteCountry: item.siteCountry,
    contactName: item.contactName,
    contactEmail: item.contactEmail,
    contactPhone: item.contactPhone,
    desiredStartDate: item.desiredStartDate?.toISOString().slice(0, 10) ?? null,
    desiredCompletionDate: item.desiredCompletionDate?.toISOString().slice(0, 10) ?? null,
    internalNotes: item.internalNotes,
    archivedAt: item.archivedAt?.toISOString() ?? null,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    customer: {
      id: item.customerId,
      displayName: item.customerDisplayName,
      archivedAt: null,
    },
  }
}

export function toProjectListResponse(result: ProjectListResult): ProjectListResponse {
  return {
    items: result.items.map(toProjectResponse),
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    totalPages: result.totalPages,
  }
}
