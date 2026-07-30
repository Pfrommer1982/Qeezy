import type { H3Event } from 'h3'
import { CompanyError } from '~/lib/company/company.errors'
import {
  PrismaCompanyAdapter,
  PrismaMembershipAdapter,
  PrismaUserAdapter,
} from '~/lib/company/prisma.company.adapter'
import { getPrismaClient, isDatabaseConfigured } from '~/lib/db/prisma.client'
import { AuditService } from '~/services/audit/audit.service'
import { TenantAuthorizationService } from '~/services/authorization/tenant-authorization.service'
import { CompanyRepository } from '~/services/company/company.repository'
import { CompanyService } from '~/services/company/company.service'
import {
  AUTHORIZATION_DENIED_EVENT,
  COMPANY_REGISTERED_EVENT,
  EventBus,
} from '~/services/events/event-bus'
import {
  MembershipRepository,
  UserRepository,
} from '~/services/membership/membership.repository'
import { MembershipService } from '~/services/membership/membership.service'
import { getAuditServiceInstance, getEventBusInstance } from './tenant-services'

let companyService: CompanyService | null = null
let membershipService: MembershipService | null = null
let tenantAuthorizationService: TenantAuthorizationService | null = null
let auditHandlerRegistered = false

export function isCompanyDatabaseConfigured(): boolean {
  return isDatabaseConfigured()
}

export function assertCompanyDatabaseConfigured(_event: H3Event): void {
  if (!isCompanyDatabaseConfigured()) {
    throw new CompanyError('COMPANY_DATABASE_UNAVAILABLE')
  }
}

function registerAuditHandlers(eventBus: EventBus, auditService: AuditService): void {
  if (auditHandlerRegistered) {
    return
  }

  eventBus.on(COMPANY_REGISTERED_EVENT, (payload) => {
    auditService.append(COMPANY_REGISTERED_EVENT, payload as Record<string, unknown>)
  })
  eventBus.on(AUTHORIZATION_DENIED_EVENT, (payload) => {
    auditService.append(AUTHORIZATION_DENIED_EVENT, payload as Record<string, unknown>)
  })

  auditHandlerRegistered = true
}

export function getTenantAuthorizationService(): TenantAuthorizationService {
  if (!tenantAuthorizationService) {
    tenantAuthorizationService = new TenantAuthorizationService(
      getEventBusInstance(),
      getAuditServiceInstance(),
    )
  }
  return tenantAuthorizationService
}

export function getMembershipService(): MembershipService {
  if (!membershipService) {
    const prisma = getPrismaClient()
    const userRepository = new UserRepository(new PrismaUserAdapter(prisma))
    const membershipRepository = new MembershipRepository(new PrismaMembershipAdapter(prisma))
    membershipService = new MembershipService(userRepository, membershipRepository)
  }
  return membershipService
}

export function getCompanyService(): CompanyService {
  if (!companyService) {
    const prisma = getPrismaClient()
    const companyRepository = new CompanyRepository(new PrismaCompanyAdapter(prisma))
    const eventBus = getEventBusInstance()
    const auditService = getAuditServiceInstance()
    registerAuditHandlers(eventBus, auditService)

    companyService = new CompanyService(
      companyRepository,
      getMembershipService(),
      getTenantAuthorizationService(),
      eventBus,
      auditService,
    )
  }
  return companyService
}

export function resetCompanyServicesForTests(): void {
  companyService = null
  membershipService = null
  tenantAuthorizationService = null
  auditHandlerRegistered = false
}

// Auth session service retained for login flows; tenant permissions use TenantAuthorizationService.
