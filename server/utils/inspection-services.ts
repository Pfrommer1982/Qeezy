import type { H3Event } from 'h3'
import { InspectionError } from '~/lib/inspection/inspection.errors'
import { PrismaInspectionAdapter } from '~/lib/inspection/prisma.inspection.adapter'
import { getPrismaClient, isDatabaseConfigured } from '~/lib/db/prisma.client'
import { PrismaProjectAdapter } from '~/lib/project/prisma.project.adapter'
import { InspectionRepository } from '~/services/inspection/inspection.repository'
import { InspectionService } from '~/services/inspection/inspection.service'
import { ProjectRepository } from '~/services/project/project.repository'
import {
  INSPECTION_ARCHIVED_EVENT,
  INSPECTION_CREATED_EVENT,
  INSPECTION_MARKED_READY_EVENT,
  INSPECTION_REOPENED_EVENT,
  INSPECTION_RESTORED_EVENT,
  INSPECTION_UPDATED_EVENT,
} from '~/services/events/event-bus'
import { getTenantAuthorizationService } from './company-services'
import { getAuditServiceInstance, getEventBusInstance } from './tenant-services'

let inspectionService: InspectionService | null = null
let auditHandlerRegistered = false

export function isInspectionDatabaseConfigured(): boolean {
  return isDatabaseConfigured()
}

export function assertInspectionDatabaseConfigured(_event: H3Event): void {
  if (!isInspectionDatabaseConfigured()) {
    throw new InspectionError('INSPECTION_CREATE_FAILED', 'Database unavailable.', 503)
  }
}

function registerInspectionAuditHandlers(): void {
  if (auditHandlerRegistered) {
    return
  }

  const eventBus = getEventBusInstance()
  const auditService = getAuditServiceInstance()

  for (const event of [
    INSPECTION_CREATED_EVENT,
    INSPECTION_UPDATED_EVENT,
    INSPECTION_MARKED_READY_EVENT,
    INSPECTION_REOPENED_EVENT,
    INSPECTION_ARCHIVED_EVENT,
    INSPECTION_RESTORED_EVENT,
  ]) {
    eventBus.on(event, (payload) => {
      auditService.append(event, payload as Record<string, unknown>)
    })
  }

  auditHandlerRegistered = true
}

export function getInspectionService(): InspectionService {
  if (!inspectionService) {
    const prisma = getPrismaClient()
    const inspectionRepository = new InspectionRepository(new PrismaInspectionAdapter(prisma))
    const projectRepository = new ProjectRepository(new PrismaProjectAdapter(prisma))
    const eventBus = getEventBusInstance()
    const auditService = getAuditServiceInstance()
    registerInspectionAuditHandlers()

    inspectionService = new InspectionService(
      inspectionRepository,
      projectRepository,
      getTenantAuthorizationService(),
      eventBus,
      auditService,
    )
  }
  return inspectionService
}

export function resetInspectionServicesForTests(): void {
  inspectionService = null
  auditHandlerRegistered = false
}
