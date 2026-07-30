import type { H3Event } from 'h3'
import { ProjectError } from '~/lib/project/project.errors'
import { PrismaProjectAdapter } from '~/lib/project/prisma.project.adapter'
import { getPrismaClient, isDatabaseConfigured } from '~/lib/db/prisma.client'
import { CustomerRepository } from '~/services/customer/customer.repository'
import { PrismaCustomerAdapter } from '~/lib/customer/prisma.customer.adapter'
import { ProjectRepository } from '~/services/project/project.repository'
import { ProjectService } from '~/services/project/project.service'
import {
  PROJECT_ARCHIVED_EVENT,
  PROJECT_CREATED_EVENT,
  PROJECT_RESTORED_EVENT,
  PROJECT_STATUS_CHANGED_EVENT,
  PROJECT_UPDATED_EVENT,
} from '~/services/events/event-bus'
import { getTenantAuthorizationService } from './company-services'
import { getAuditServiceInstance, getEventBusInstance } from './tenant-services'

let projectService: ProjectService | null = null
let auditHandlerRegistered = false

export function isProjectDatabaseConfigured(): boolean {
  return isDatabaseConfigured()
}

export function assertProjectDatabaseConfigured(_event: H3Event): void {
  if (!isProjectDatabaseConfigured()) {
    throw new ProjectError('PROJECT_DATABASE_UNAVAILABLE')
  }
}

function registerProjectAuditHandlers(): void {
  if (auditHandlerRegistered) {
    return
  }

  const eventBus = getEventBusInstance()
  const auditService = getAuditServiceInstance()

  for (const event of [
    PROJECT_CREATED_EVENT,
    PROJECT_UPDATED_EVENT,
    PROJECT_STATUS_CHANGED_EVENT,
    PROJECT_ARCHIVED_EVENT,
    PROJECT_RESTORED_EVENT,
  ]) {
    eventBus.on(event, (payload) => {
      auditService.append(event, payload as Record<string, unknown>)
    })
  }

  auditHandlerRegistered = true
}

export function getProjectService(): ProjectService {
  if (!projectService) {
    const prisma = getPrismaClient()
    const projectRepository = new ProjectRepository(new PrismaProjectAdapter(prisma))
    const customerRepository = new CustomerRepository(new PrismaCustomerAdapter(prisma))
    const eventBus = getEventBusInstance()
    const auditService = getAuditServiceInstance()
    registerProjectAuditHandlers()

    projectService = new ProjectService(
      projectRepository,
      customerRepository,
      getTenantAuthorizationService(),
      eventBus,
      auditService,
    )
  }
  return projectService
}

export function resetProjectServicesForTests(): void {
  projectService = null
  auditHandlerRegistered = false
}
