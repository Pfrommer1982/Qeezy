export type CustomerType = 'PRIVATE' | 'BUSINESS'

export type CustomerSort = 'name_asc' | 'name_desc' | 'newest' | 'oldest'

export interface Customer {
  id: string
  companyId: string
  type: CustomerType
  displayName: string
  firstName: string | null
  lastName: string | null
  companyName: string | null
  email: string | null
  phone: string | null
  secondaryPhone: string | null
  street: string | null
  houseNumber: string | null
  houseNumberAddition: string | null
  postalCode: string | null
  city: string | null
  country: string
  notes: string | null
  archivedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface CreateCustomerInput {
  type: CustomerType
  firstName?: string | null
  lastName?: string | null
  companyName?: string | null
  email?: string | null
  phone?: string | null
  secondaryPhone?: string | null
  street?: string | null
  houseNumber?: string | null
  houseNumberAddition?: string | null
  postalCode?: string | null
  city?: string | null
  country: string
  notes?: string | null
}

export interface UpdateCustomerInput {
  type?: CustomerType
  firstName?: string | null
  lastName?: string | null
  companyName?: string | null
  email?: string | null
  phone?: string | null
  secondaryPhone?: string | null
  street?: string | null
  houseNumber?: string | null
  houseNumberAddition?: string | null
  postalCode?: string | null
  city?: string | null
  country?: string
  notes?: string | null
}

export interface CustomerListQuery {
  search?: string
  /** When true, return only archived. When 'all', return active and archived. */
  archivedFilter: 'active' | 'archived' | 'all'
  page: number
  pageSize: number
  sort: CustomerSort
}

export interface CustomerListResult {
  items: Customer[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface CustomerResponse {
  id: string
  type: CustomerType
  displayName: string
  firstName: string | null
  lastName: string | null
  companyName: string | null
  email: string | null
  phone: string | null
  secondaryPhone: string | null
  street: string | null
  houseNumber: string | null
  houseNumberAddition: string | null
  postalCode: string | null
  city: string | null
  country: string
  notes: string | null
  archivedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface CustomerListResponse {
  items: CustomerResponse[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export function toCustomerResponse(customer: Customer): CustomerResponse {
  return {
    id: customer.id,
    type: customer.type,
    displayName: customer.displayName,
    firstName: customer.firstName,
    lastName: customer.lastName,
    companyName: customer.companyName,
    email: customer.email,
    phone: customer.phone,
    secondaryPhone: customer.secondaryPhone,
    street: customer.street,
    houseNumber: customer.houseNumber,
    houseNumberAddition: customer.houseNumberAddition,
    postalCode: customer.postalCode,
    city: customer.city,
    country: customer.country,
    notes: customer.notes,
    archivedAt: customer.archivedAt?.toISOString() ?? null,
    createdAt: customer.createdAt.toISOString(),
    updatedAt: customer.updatedAt.toISOString(),
  }
}

export function toCustomerListResponse(result: CustomerListResult): CustomerListResponse {
  return {
    items: result.items.map(toCustomerResponse),
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    totalPages: result.totalPages,
  }
}
