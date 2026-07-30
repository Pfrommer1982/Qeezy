<script setup lang="ts">
import { ROUTES } from '~/config/routes'
import type {
  InspectionAttachmentContext,
  InspectionEditorHandlers,
} from '~/features/inspections/inspection-editor.types'
import type { AttachmentResponse } from '~/types/attachment'
import { useAttachments } from '~/composables/useAttachments'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const inspectionId = computed(() => String(route.params.id ?? ''))

const {
  inspection,
  status,
  error,
  versionConflict,
  saving,
  ensureInspection,
  fetchInspection,
  updateInspection,
  markReady,
  reopen,
  archiveInspection,
  restoreInspection,
  addArea,
  updateArea,
  deleteArea,
  addSurface,
  updateSurface,
  deleteSurface,
  addDeduction,
  updateDeduction,
  deleteDeduction,
} = useInspection(inspectionId)
const {
  attachments,
  uploading: attachmentsUploading,
  fetchAttachments,
  uploadFile,
  updateAttachment,
  archiveAttachment,
  restoreAttachment,
  getSignedUrl,
  attachmentsForOwner,
} = useAttachments(inspectionId)
const { loadCapabilities, can } = useTenantCapabilities()

await Promise.all([ensureInspection(), loadCapabilities(), fetchAttachments()])

const handlers: InspectionEditorHandlers = {
  saveMetadata: async (input) => {
    await updateInspection(input)
  },
  markReady: async () => {
    await markReady()
  },
  reopen: async () => {
    await reopen()
  },
  archive: async () => {
    await archiveInspection()
    if (inspection.value?.projectId) {
      await router.push({
        path: `${ROUTES.PROJECTS}/${inspection.value.projectId}/inspections`,
        query: { archived: 'archived' },
      })
    }
  },
  restore: async () => {
    await restoreInspection()
  },
  addArea: async (input) => {
    await addArea(input)
  },
  updateArea: async (areaId, input) => {
    await updateArea(areaId, input)
  },
  deleteArea: async (areaId) => {
    await deleteArea(areaId)
  },
  addSurface: async (areaId, input) => {
    await addSurface(areaId, input)
  },
  updateSurface: async (areaId, surfaceId, input) => {
    await updateSurface(areaId, surfaceId, input)
  },
  deleteSurface: async (areaId, surfaceId) => {
    await deleteSurface(areaId, surfaceId)
  },
  addDeduction: async (areaId, surfaceId, input) => {
    await addDeduction(areaId, surfaceId, input)
  },
  updateDeduction: async (areaId, surfaceId, deductionId, input) => {
    await updateDeduction(areaId, surfaceId, deductionId, input)
  },
  deleteDeduction: async (areaId, surfaceId, deductionId) => {
    await deleteDeduction(areaId, surfaceId, deductionId)
  },
}

async function handleRefresh(): Promise<void> {
  await Promise.all([fetchInspection(), fetchAttachments()])
}

const attachmentContext = computed<InspectionAttachmentContext>(() => ({
  attachments: attachments.value,
  uploading: attachmentsUploading.value,
  canCreate: can('inspection_attachment:create'),
  canUpdate: can('inspection_attachment:update'),
  canArchive: can('inspection_attachment:archive'),
  canRestore: can('inspection_attachment:restore'),
  upload: async (file, owner) => {
    await uploadFile(file, owner)
  },
  updateCaption: async (attachmentId, caption) => {
    await updateAttachment(attachmentId, { caption })
  },
  archive: async (attachmentId) => {
    await archiveAttachment(attachmentId)
  },
  restore: async (attachmentId) => {
    await restoreAttachment(attachmentId)
  },
  preview: async (attachment: AttachmentResponse) => {
    const { signedUrl } = await getSignedUrl(attachment.id)
    window.open(signedUrl, '_blank', 'noopener,noreferrer')
  },
  forOwner: (owner) => attachmentsForOwner(owner),
}))
</script>

<template>
  <div>
    <UiPageHeader
      :title="inspection?.title ?? t('inspection.detail.title')"
      :subtitle="t('inspection.detail.subtitle')"
    />

    <div v-if="inspection" class="mt-4 flex flex-wrap gap-3">
      <NuxtLink :to="`${ROUTES.PROJECTS}/${inspection.projectId}`">
        <UiButton variant="secondary">{{ t('inspection.detail.back') }}</UiButton>
      </NuxtLink>
      <NuxtLink :to="`${ROUTES.PROJECTS}/${inspection.projectId}/inspections`">
        <UiButton variant="secondary">{{ t('inspection.detail.backToList') }}</UiButton>
      </NuxtLink>
    </div>

    <div v-if="status === 'loading'" class="mt-8 flex justify-center py-12">
      <UiSpinner :label="t('common.loading')" />
    </div>

    <p v-else-if="error" class="mt-6 text-sm text-error" role="alert">{{ error }}</p>

    <InspectionEditor
      v-else-if="inspection"
      class="mt-6"
      :inspection="inspection"
      :saving="saving"
      :version-conflict="versionConflict"
      :can-update="can('inspection:update')"
      :can-mark-ready="can('inspection:mark_ready')"
      :can-reopen="can('inspection:reopen')"
      :can-archive="can('inspection:archive')"
      :can-restore="can('inspection:restore')"
      :handlers="handlers"
      :attachment-context="attachmentContext"
      @refresh="handleRefresh"
    />
  </div>
</template>
