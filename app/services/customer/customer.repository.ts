import type { CustomerPort } from '~/lib/customer/customer.port'
import { TenantError } from '~/lib/tenant/tenant.errors'
import type {
  CreateCustomerInput,
  Customer,
  CustomerListQuery,
  CustomerListResult,
  UpdateCustomerInput,
} from '~/types/customer'
import type { TenantContext } from '~/types/tenant'

export class CustomerRepository {
  private readonly customerPort: CustomerPort

  constructor(customerPort: CustomerPort) {
    this.customerPort = customerPort
  }

  listForTenant(tenant: TenantContext, query: CustomerListQuery): Promise<CustomerListResult> {
    return this.customerPort.listForCompany(tenant.companyId, query)
  }

  findByIdForTenant(tenant: TenantContext, customerId: string): Promise<Customer | null> {
    return this.customerPort.findByIdForCompany(tenant.companyId, customerId)
  }

  createForTenant(
    tenant: TenantContext,
    input: CreateCustomerInput & { displayName: string },
  ): Promise<Customer> {
    return this.customerPort.createForCompany(tenant.companyId, input)
  }

  async updateForTenant(
    tenant: TenantContext,
    customerId: string,
    input: UpdateCustomerInput & { displayName?: string },
  ): Promise<Customer> {
    const updated = await this.customerPort.updateForCompany(tenant.companyId, customerId, input)
    if (!updated) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }
    return updated
  }

  async archiveForTenant(tenant: TenantContext, customerId: string): Promise<Customer> {
    const archived = await this.customerPort.archiveForCompany(tenant.companyId, customerId)
    if (!archived) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }
    return archived
  }

  async restoreForTenant(tenant: TenantContext, customerId: string): Promise<Customer> {
    const restored = await this.customerPort.restoreForCompany(tenant.companyId, customerId)
    if (!restored) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }
    return restored
  }
}
