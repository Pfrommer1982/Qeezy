import type { H3Event } from 'h3'
import { AuditService } from '~/services/audit/audit.service'
import { EventBus } from '~/services/events/event-bus'

let eventBus: EventBus | null = null
let auditService: AuditService | null = null

export function getEventBusInstance(): EventBus {
  if (!eventBus) {
    eventBus = new EventBus()
  }
  return eventBus
}

export function getAuditServiceInstance(): AuditService {
  if (!auditService) {
    auditService = new AuditService()
  }
  return auditService
}

export function resetTenantInfrastructureForTests(): void {
  eventBus = null
  auditService = null
}

export function assertTenantRequiredRoute(event: H3Event, path: string): boolean {
  void event
  return path.startsWith('/api/companies/current')
}
