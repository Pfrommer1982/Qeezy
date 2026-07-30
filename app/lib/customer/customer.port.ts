/* eslint-disable no-unused-vars -- Port method signatures document parameter intent */
import type {
  CreateCustomerInput,
  Customer,
  CustomerListQuery,
  CustomerListResult,
  UpdateCustomerInput,
} from '~/types/customer'

export type CustomerPort = {
  listForCompany: (companyId: string, query: CustomerListQuery) => Promise<CustomerListResult>
  findByIdForCompany: (companyId: string, customerId: string) => Promise<Customer | null>
  createForCompany: (companyId: string, input: CreateCustomerInput & { displayName: string }) => Promise<Customer>
  updateForCompany: (
    companyId: string,
    customerId: string,
    input: UpdateCustomerInput & { displayName?: string },
  ) => Promise<Customer | null>
  archiveForCompany: (companyId: string, customerId: string) => Promise<Customer | null>
  restoreForCompany: (companyId: string, customerId: string) => Promise<Customer | null>
}

export function mapPrismaCustomer(record: {
  id: string
  companyId: string
  type: 'PRIVATE' | 'BUSINESS'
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
}): Customer {
  return {
    id: record.id,
    companyId: record.companyId,
    type: record.type,
    displayName: record.displayName,
    firstName: record.firstName,
    lastName: record.lastName,
    companyName: record.companyName,
    email: record.email,
    phone: record.phone,
    secondaryPhone: record.secondaryPhone,
    street: record.street,
    houseNumber: record.houseNumber,
    houseNumberAddition: record.houseNumberAddition,
    postalCode: record.postalCode,
    city: record.city,
    country: record.country,
    notes: record.notes,
    archivedAt: record.archivedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}
