import { describe, expect, it } from 'vitest'
import type { CustomerPort } from '../../../app/lib/customer/customer.port'
import { CustomerRepository } from '../../../app/services/customer/customer.repository'
import type { Customer, CustomerListQuery } from '../../../app/types/customer'
import { createTenantContext } from '../../../app/types/tenant'

class InMemoryCustomerPort implements CustomerPort {
  constructor(
    private readonly companyA: Customer[],
    private readonly companyB: Customer[],
  ) {}

  listForCompany(companyId: string, query: CustomerListQuery) {
    const source = companyId === 'company-a' ? this.companyA : this.companyB
    let items = source.filter((item) =>
      query.archivedFilter === 'all'
        ? true
        : query.archivedFilter === 'archived'
          ? Boolean(item.archivedAt)
          : !item.archivedAt,
    )

    return Promise.resolve({
      items,
      total: items.length,
      page: query.page,
      pageSize: query.pageSize,
      totalPages: items.length === 0 ? 0 : 1,
    })
  }

  findByIdForCompany(companyId: string, customerId: string) {
    const source = companyId === 'company-a' ? this.companyA : this.companyB
    return Promise.resolve(source.find((item) => item.id === customerId) ?? null)
  }

  createForCompany() {
    return Promise.reject(new Error('not implemented'))
  }

  updateForCompany(companyId: string, customerId: string) {
    return this.findByIdForCompany(companyId, customerId)
  }

  archiveForCompany(companyId: string, customerId: string) {
    return this.findByIdForCompany(companyId, customerId)
  }

  restoreForCompany(companyId: string, customerId: string) {
    return this.findByIdForCompany(companyId, customerId)
  }
}

const baseCustomer = (id: string, companyId: string): Customer => ({
  id,
  companyId,
  type: 'PRIVATE',
  displayName: `Customer ${id}`,
  firstName: 'Test',
  lastName: 'User',
  companyName: null,
  email: null,
  phone: null,
  secondaryPhone: null,
  street: null,
  houseNumber: null,
  houseNumberAddition: null,
  postalCode: null,
  city: null,
  country: 'NL',
  notes: null,
  archivedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
})

describe('customer repository tenant isolation', () => {
  const tenantA = createTenantContext({
    authUserId: 'auth-a',
    userId: 'user-a',
    companyId: 'company-a',
    membershipId: 'membership-a',
    role: 'OWNER',
  })

  const tenantB = createTenantContext({
    authUserId: 'auth-b',
    userId: 'user-b',
    companyId: 'company-b',
    membershipId: 'membership-b',
    role: 'OWNER',
  })

  const port = new InMemoryCustomerPort(
    [baseCustomer('customer-a', 'company-a')],
    [baseCustomer('customer-b', 'company-b')],
  )

  const repository = new CustomerRepository(port)
  const listQuery = {
    archivedFilter: 'active' as const,
    page: 1,
    pageSize: 20,
    sort: 'name_asc' as const,
  }

  it('lists only tenant A customers', async () => {
    const result = await repository.listForTenant(tenantA, listQuery)
    expect(result.items).toHaveLength(1)
    expect(result.items[0]?.companyId).toBe('company-a')
  })

  it('does not return tenant B customer for tenant A', async () => {
    const customer = await repository.findByIdForTenant(tenantA, 'customer-b')
    expect(customer).toBeNull()
  })
})
