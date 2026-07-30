import { computeDisplayName } from '~/lib/customer/customer.validation'
import type { AuditService } from '~/services/audit/audit.service'
import type { TenantAuthorizationService } from '~/services/authorization/tenant-authorization.service'
import type { CustomerRepository } from '~/services/customer/customer.repository'
import {
  CUSTOMER_ARCHIVED_EVENT,
  CUSTOMER_CREATED_EVENT,
  CUSTOMER_RESTORED_EVENT,
  CUSTOMER_UPDATED_EVENT,
  type EventBus,
} from '~/services/events/event-bus'
import type {
  CreateCustomerInput,
  Customer,
  CustomerListQuery,
  CustomerListResult,
  UpdateCustomerInput,
} from '~/types/customer'
import type { TenantContext } from '~/types/tenant'
import { TenantError } from '~/lib/tenant/tenant.errors'

export class CustomerService {
  private readonly customerRepository: CustomerRepository
  private readonly tenantAuthorization: TenantAuthorizationService
  private readonly eventBus: EventBus
  private readonly auditService: AuditService

  constructor(
    customerRepository: CustomerRepository,
    tenantAuthorization: TenantAuthorizationService,
    eventBus: EventBus,
    auditService: AuditService,
  ) {
    this.customerRepository = customerRepository
    this.tenantAuthorization = tenantAuthorization
    this.eventBus = eventBus
    this.auditService = auditService
  }

  listCustomers(tenant: TenantContext, query: CustomerListQuery): Promise<CustomerListResult> {
    this.tenantAuthorization.require(tenant, 'customer:read')
    return this.customerRepository.listForTenant(tenant, query)
  }

  getCustomer(tenant: TenantContext, customerId: string): Promise<Customer> {
    this.tenantAuthorization.require(tenant, 'customer:read')
    return this.requireCustomer(tenant, customerId)
  }

  async createCustomer(tenant: TenantContext, input: CreateCustomerInput): Promise<Customer> {
    this.tenantAuthorization.require(tenant, 'customer:create')

    const displayName = computeDisplayName(input)
    const customer = await this.customerRepository.createForTenant(tenant, {
      ...input,
      displayName,
    })

    this.emitCustomerEvent(CUSTOMER_CREATED_EVENT, tenant, customer.id)
    return customer
  }

  async updateCustomer(
    tenant: TenantContext,
    customerId: string,
    input: UpdateCustomerInput,
  ): Promise<Customer> {
    this.tenantAuthorization.require(tenant, 'customer:update')

    const existing = await this.customerRepository.findByIdForTenant(tenant, customerId)
    if (!existing) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }

    const merged = {
      type: input.type ?? existing.type,
      firstName: input.firstName !== undefined ? input.firstName : existing.firstName,
      lastName: input.lastName !== undefined ? input.lastName : existing.lastName,
      companyName: input.companyName !== undefined ? input.companyName : existing.companyName,
    }

    const displayName = computeDisplayName(merged)
    const updated = await this.customerRepository.updateForTenant(tenant, customerId, {
      ...input,
      displayName,
    })

    this.emitCustomerEvent(CUSTOMER_UPDATED_EVENT, tenant, updated.id)
    return updated
  }

  async archiveCustomer(tenant: TenantContext, customerId: string): Promise<Customer> {
    this.tenantAuthorization.require(tenant, 'customer:archive')

    const archived = await this.customerRepository.archiveForTenant(tenant, customerId)
    this.emitCustomerEvent(CUSTOMER_ARCHIVED_EVENT, tenant, archived.id)
    return archived
  }

  async restoreCustomer(tenant: TenantContext, customerId: string): Promise<Customer> {
    this.tenantAuthorization.require(tenant, 'customer:restore')

    const restored = await this.customerRepository.restoreForTenant(tenant, customerId)
    this.emitCustomerEvent(CUSTOMER_RESTORED_EVENT, tenant, restored.id)
    return restored
  }

  private async requireCustomer(tenant: TenantContext, customerId: string): Promise<Customer> {
    const customer = await this.customerRepository.findByIdForTenant(tenant, customerId)
    if (!customer) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }
    return customer
  }

  private emitCustomerEvent(event: string, tenant: TenantContext, customerId: string): void {
    const payload = {
      companyId: tenant.companyId,
      userId: tenant.userId,
      customerId,
      recordedAt: new Date().toISOString(),
    }
    this.eventBus.emit(event, payload)
    this.auditService.append(event, payload)
  }
}
