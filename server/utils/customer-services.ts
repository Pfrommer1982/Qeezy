import type { H3Event } from 'h3'
import { CustomerError } from '~/lib/customer/customer.errors'
import { PrismaCustomerAdapter } from '~/lib/customer/prisma.customer.adapter'
import { getPrismaClient, isDatabaseConfigured } from '~/lib/db/prisma.client'
import { CustomerRepository } from '~/services/customer/customer.repository'
import { CustomerService } from '~/services/customer/customer.service'
import {
  CUSTOMER_ARCHIVED_EVENT,
  CUSTOMER_CREATED_EVENT,
  CUSTOMER_RESTORED_EVENT,
  CUSTOMER_UPDATED_EVENT,
} from '~/services/events/event-bus'
import { getTenantAuthorizationService } from './company-services'
import { getAuditServiceInstance, getEventBusInstance } from './tenant-services'

let customerService: CustomerService | null = null
let auditHandlerRegistered = false

export function isCustomerDatabaseConfigured(): boolean {
  return isDatabaseConfigured()
}

export function assertCustomerDatabaseConfigured(_event: H3Event): void {
  if (!isCustomerDatabaseConfigured()) {
    throw new CustomerError('CUSTOMER_DATABASE_UNAVAILABLE')
  }
}

function registerCustomerAuditHandlers(): void {
  if (auditHandlerRegistered) {
    return
  }

  const eventBus = getEventBusInstance()
  const auditService = getAuditServiceInstance()

  for (const event of [
    CUSTOMER_CREATED_EVENT,
    CUSTOMER_UPDATED_EVENT,
    CUSTOMER_ARCHIVED_EVENT,
    CUSTOMER_RESTORED_EVENT,
  ]) {
    eventBus.on(event, (payload) => {
      auditService.append(event, payload as Record<string, unknown>)
    })
  }

  auditHandlerRegistered = true
}

export function getCustomerService(): CustomerService {
  if (!customerService) {
    const prisma = getPrismaClient()
    const customerRepository = new CustomerRepository(new PrismaCustomerAdapter(prisma))
    const eventBus = getEventBusInstance()
    const auditService = getAuditServiceInstance()
    registerCustomerAuditHandlers()

    customerService = new CustomerService(
      customerRepository,
      getTenantAuthorizationService(),
      eventBus,
      auditService,
    )
  }
  return customerService
}

export function resetCustomerServicesForTests(): void {
  customerService = null
  auditHandlerRegistered = false
}
