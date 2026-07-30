/* eslint-disable no-unused-vars -- handler signature documents payload shape */
export type DomainEventHandler<TPayload = unknown> = (payload: TPayload) => void

export class EventBus {
  private readonly handlers = new Map<string, DomainEventHandler[]>()

  on<TPayload>(eventName: string, handler: DomainEventHandler<TPayload>): void {
    const existing = this.handlers.get(eventName) ?? []
    existing.push(handler as DomainEventHandler)
    this.handlers.set(eventName, existing)
  }

  emit<TPayload>(eventName: string, payload: TPayload): void {
    const handlers = this.handlers.get(eventName) ?? []
    for (const handler of handlers) {
      handler(payload)
    }
  }

  clear(): void {
    this.handlers.clear()
  }
}

export const COMPANY_REGISTERED_EVENT = 'CompanyRegistered'
export const COMPANY_PROFILE_UPDATED_EVENT = 'CompanyProfileUpdated'
export const AUTHORIZATION_DENIED_EVENT = 'AuthorizationDenied'
export const TENANT_CONTEXT_FAILED_EVENT = 'TenantContextResolutionFailed'
export const DUPLICATE_INITIAL_COMPANY_EVENT = 'DuplicateInitialCompanyAttempt'
export const CUSTOMER_CREATED_EVENT = 'CustomerCreated'
export const CUSTOMER_UPDATED_EVENT = 'CustomerUpdated'
export const CUSTOMER_ARCHIVED_EVENT = 'CustomerArchived'
export const CUSTOMER_RESTORED_EVENT = 'CustomerRestored'
export const PROJECT_CREATED_EVENT = 'ProjectCreated'
export const PROJECT_UPDATED_EVENT = 'ProjectUpdated'
export const PROJECT_STATUS_CHANGED_EVENT = 'ProjectStatusChanged'
export const PROJECT_ARCHIVED_EVENT = 'ProjectArchived'
export const PROJECT_RESTORED_EVENT = 'ProjectRestored'
export const INSPECTION_CREATED_EVENT = 'InspectionCreated'
export const INSPECTION_UPDATED_EVENT = 'InspectionUpdated'
export const INSPECTION_MARKED_READY_EVENT = 'InspectionMarkedReady'
export const INSPECTION_REOPENED_EVENT = 'InspectionReopened'
export const INSPECTION_ARCHIVED_EVENT = 'InspectionArchived'
export const INSPECTION_RESTORED_EVENT = 'InspectionRestored'
export const INSPECTION_AREA_ADDED_EVENT = 'InspectionAreaAdded'
export const INSPECTION_AREA_REMOVED_EVENT = 'InspectionAreaRemoved'
export const INSPECTION_SURFACE_ADDED_EVENT = 'InspectionSurfaceAdded'
export const INSPECTION_SURFACE_REMOVED_EVENT = 'InspectionSurfaceRemoved'
export const ATTACHMENT_UPLOADED_EVENT = 'AttachmentUploaded'
export const ATTACHMENT_UPDATED_EVENT = 'AttachmentUpdated'
export const ATTACHMENT_ARCHIVED_EVENT = 'AttachmentArchived'
export const ATTACHMENT_RESTORED_EVENT = 'AttachmentRestored'

export interface CompanyRegisteredPayload {
  companyId: string
  userId: string
  companyName: string
}
