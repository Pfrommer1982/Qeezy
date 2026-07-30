import type { H3Event } from 'h3'
import { AttachmentError } from '~/lib/attachment/attachment.errors'
import { PrismaAttachmentAdapter } from '~/lib/attachment/prisma.attachment.adapter'
import { PrismaAttachmentInspectionAdapter } from '~/lib/attachment/prisma.attachment-inspection.adapter'
import { getPrismaClient, isDatabaseConfigured } from '~/lib/db/prisma.client'
import {
  getInMemoryStorageAdapter,
  InMemoryStorageAdapter,
} from '~/lib/storage/in-memory.storage.adapter'
import { INSPECTION_ATTACHMENTS_BUCKET } from '~/lib/storage/storage.port'
import {
  isSupabaseStorageConfigured,
  SupabaseStorageAdapter,
} from '~/lib/storage/supabase.storage.adapter'
import type { StoragePort } from '~/lib/storage/storage.port'
import { AttachmentRepository } from '~/services/attachment/attachment.repository'
import { AttachmentService } from '~/services/attachment/attachment.service'
import {
  ATTACHMENT_ARCHIVED_EVENT,
  ATTACHMENT_RESTORED_EVENT,
  ATTACHMENT_UPDATED_EVENT,
  ATTACHMENT_UPLOADED_EVENT,
} from '~/services/events/event-bus'
import { getTenantAuthorizationService } from './company-services'
import { isE2eAuthMockEnabled } from './e2e-auth'
import { getAuditServiceInstance, getEventBusInstance } from './tenant-services'

let attachmentService: AttachmentService | null = null
let auditHandlerRegistered = false

export function isAttachmentDatabaseConfigured(): boolean {
  return isDatabaseConfigured()
}

export function assertAttachmentDatabaseConfigured(_event: H3Event): void {
  if (!isAttachmentDatabaseConfigured()) {
    throw new AttachmentError('ATTACHMENT_CREATE_FAILED', 'Database unavailable.', 503)
  }
}

function registerAttachmentAuditHandlers(): void {
  if (auditHandlerRegistered) {
    return
  }

  const eventBus = getEventBusInstance()
  const auditService = getAuditServiceInstance()

  for (const event of [
    ATTACHMENT_UPLOADED_EVENT,
    ATTACHMENT_UPDATED_EVENT,
    ATTACHMENT_ARCHIVED_EVENT,
    ATTACHMENT_RESTORED_EVENT,
  ]) {
    eventBus.on(event, (payload) => {
      auditService.append(event, payload as Record<string, unknown>)
    })
  }

  auditHandlerRegistered = true
}

function createStoragePort(): StoragePort {
  if (isE2eAuthMockEnabled()) {
    return getInMemoryStorageAdapter()
  }

  const config = useRuntimeConfig()
  const storageConfig = {
    supabaseUrl: config.supabaseUrl || config.public.supabaseUrl,
    supabaseServiceRoleKey: config.supabaseServiceRoleKey,
    bucket: config.supabaseStorageBucket || INSPECTION_ATTACHMENTS_BUCKET,
  }

  if (!isSupabaseStorageConfigured(storageConfig)) {
    throw new AttachmentError('ATTACHMENT_STORAGE_UNAVAILABLE', undefined, 503)
  }

  return new SupabaseStorageAdapter(storageConfig)
}

export function getAttachmentService(): AttachmentService {
  if (!attachmentService) {
    const prisma = getPrismaClient()
    const storage = createStoragePort()
    const attachmentRepository = new AttachmentRepository(new PrismaAttachmentAdapter(prisma))
    const inspectionPort = new PrismaAttachmentInspectionAdapter(prisma)
    const eventBus = getEventBusInstance()
    const auditService = getAuditServiceInstance()
    registerAttachmentAuditHandlers()

    attachmentService = new AttachmentService(
      attachmentRepository,
      inspectionPort,
      storage,
      getTenantAuthorizationService(),
      eventBus,
      auditService,
    )
  }
  return attachmentService
}

export function getAttachmentStorageForE2e(): InMemoryStorageAdapter {
  return getInMemoryStorageAdapter()
}

export function resetAttachmentServicesForTests(): void {
  attachmentService = null
  auditHandlerRegistered = false
}
