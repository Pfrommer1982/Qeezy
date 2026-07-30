<script setup lang="ts">
import type { AttachmentResponse } from '~/types/attachment'

defineProps<{
  attachments: AttachmentResponse[]
  uploading: boolean
  editable: boolean
  canCreate: boolean
  canUpdate: boolean
  canArchive: boolean
  canRestore: boolean
  showArchived: boolean
  ownerLabel?: string
  inspectionAreaId?: string | null
  inspectionSurfaceId?: string | null
}>()

const emit = defineEmits<{
  upload: [file: File]
  updateCaption: [attachmentId: string, caption: string]
  archive: [attachmentId: string]
  restore: [attachmentId: string]
  preview: [attachment: AttachmentResponse]
}>()

const { t } = useI18n()
const fileInput = ref<HTMLInputElement | null>(null)
const editingCaptionId = ref<string | null>(null)
const captionDraft = ref('')

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString('nl-NL')
}

function openFilePicker(): void {
  fileInput.value?.click()
}

function onFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) {
    emit('upload', file)
  }
  input.value = ''
}

function startEditCaption(attachment: AttachmentResponse): void {
  editingCaptionId.value = attachment.id
  captionDraft.value = attachment.caption ?? ''
}

async function saveCaption(attachmentId: string): Promise<void> {
  emit('updateCaption', attachmentId, captionDraft.value.trim())
  editingCaptionId.value = null
  captionDraft.value = ''
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h3 class="text-sm font-semibold text-text">
        {{ ownerLabel ?? t('inspection.attachments.title') }}
      </h3>
      <UiButton
        v-if="editable && canCreate"
        variant="secondary"
        size="sm"
        :loading="uploading"
        @click="openFilePicker"
      >
        {{ t('inspection.attachments.upload') }}
      </UiButton>
      <input
        ref="fileInput"
        type="file"
        class="hidden"
        accept=".jpg,.jpeg,.png,.webp,.heic,.pdf,image/jpeg,image/png,image/webp,image/heic,application/pdf"
        @change="onFileSelected"
      >
    </div>

    <p v-if="attachments.length === 0" class="text-sm text-text-muted">
      {{ showArchived ? t('inspection.attachments.emptyArchived') : t('inspection.attachments.empty') }}
    </p>

    <ul v-else class="grid gap-3 sm:grid-cols-2">
      <li
        v-for="attachment in attachments"
        :key="attachment.id"
        class="rounded-lg border border-border bg-surface p-3"
      >
        <div class="flex gap-3">
          <button
            type="button"
            class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted/30"
            @click="emit('preview', attachment)"
          >
            <AttachmentThumbnail
              v-if="attachment.isImage"
              :attachment-id="attachment.id"
              :alt="attachment.originalFilename"
            />
            <span v-else class="px-1 text-xs font-medium uppercase text-text-muted">
              {{ attachment.fileExtension }}
            </span>
          </button>

          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-text">{{ attachment.originalFilename }}</p>
            <p class="text-xs text-text-muted">
              {{ formatFileSize(attachment.fileSize) }} · {{ formatDate(attachment.createdAt) }}
            </p>

            <div v-if="editingCaptionId === attachment.id" class="mt-2 space-y-2">
              <label :for="`caption-${attachment.id}`" class="sr-only">
                {{ t('inspection.attachments.caption') }}
              </label>
              <textarea
                :id="`caption-${attachment.id}`"
                v-model="captionDraft"
                rows="2"
                class="w-full rounded-md border border-border bg-surface px-2 py-1 text-sm"
              />
              <div class="flex gap-2">
                <UiButton size="sm" @click="saveCaption(attachment.id)">
                  {{ t('inspection.attachments.saveCaption') }}
                </UiButton>
                <UiButton size="sm" variant="secondary" @click="editingCaptionId = null">
                  {{ t('inspection.editor.cancel') }}
                </UiButton>
              </div>
            </div>
            <p v-else-if="attachment.caption" class="mt-1 text-sm text-text-muted">
              {{ attachment.caption }}
            </p>
          </div>
        </div>

        <div class="mt-3 flex flex-wrap gap-2">
          <UiButton
            v-if="attachment.isImage || attachment.isPdf"
            size="sm"
            variant="secondary"
            @click="emit('preview', attachment)"
          >
            {{ t('inspection.attachments.preview') }}
          </UiButton>
          <UiButton
            v-if="editable && canUpdate && editingCaptionId !== attachment.id"
            size="sm"
            variant="secondary"
            @click="startEditCaption(attachment)"
          >
            {{ t('inspection.attachments.editCaption') }}
          </UiButton>
          <UiButton
            v-if="editable && canArchive && !attachment.archivedAt"
            size="sm"
            variant="secondary"
            @click="emit('archive', attachment.id)"
          >
            {{ t('inspection.attachments.archive') }}
          </UiButton>
          <UiButton
            v-if="canRestore && attachment.archivedAt"
            size="sm"
            @click="emit('restore', attachment.id)"
          >
            {{ t('inspection.attachments.restore') }}
          </UiButton>
        </div>
      </li>
    </ul>
  </div>
</template>
