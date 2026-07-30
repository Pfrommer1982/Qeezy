<script setup lang="ts">
import { ROUTES } from '~/config/routes'
import { getAllowedNextStatuses } from '~/lib/project/project.status-transitions'
import type { ProjectStatus } from '~/types/project'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const projectId = computed(() => String(route.params.id ?? ''))

const {
  project,
  status,
  error,
  ensureProject,
  updateProject,
  changeStatus,
  archiveProject,
  restoreProject,
} = useProject(projectId)
const { loadCapabilities, can } = useTenantCapabilities()

await Promise.all([ensureProject(), loadCapabilities()])

const editing = ref(false)
const saving = ref(false)
const actionLoading = ref(false)
const formError = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const showArchiveConfirm = ref(false)
const selectedStatus = ref<ProjectStatus>('DRAFT')

watch(
  project,
  (value) => {
    if (value) {
      selectedStatus.value = value.status
    }
  },
  { immediate: true },
)

const allowedStatuses = computed(() => {
  if (!project.value) {
    return [] as ProjectStatus[]
  }
  return getAllowedNextStatuses(project.value.status)
})

async function handleUpdate(payload: Record<string, unknown>): Promise<void> {
  if (saving.value) {
    return
  }

  saving.value = true
  formError.value = null
  successMessage.value = null

  try {
    await updateProject(payload as never)
    editing.value = false
    successMessage.value = t('project.detail.updateSuccess')
  } catch (updateError) {
    formError.value = extractErrorMessage(updateError)
  } finally {
    saving.value = false
  }
}

async function handleStatusChange(): Promise<void> {
  if (!project.value || actionLoading.value || selectedStatus.value === project.value.status) {
    return
  }

  actionLoading.value = true
  formError.value = null
  successMessage.value = null

  try {
    await changeStatus(selectedStatus.value)
    successMessage.value = t('project.detail.statusSuccess')
  } catch (statusError) {
    formError.value = extractErrorMessage(statusError)
    selectedStatus.value = project.value.status
  } finally {
    actionLoading.value = false
  }
}

async function confirmArchive(): Promise<void> {
  if (actionLoading.value) {
    return
  }

  actionLoading.value = true
  formError.value = null
  successMessage.value = null

  try {
    await archiveProject()
    showArchiveConfirm.value = false
    successMessage.value = t('project.detail.archiveSuccess')
    await router.push({ path: ROUTES.PROJECTS, query: { archived: 'archived' } })
  } catch (archiveError) {
    formError.value = extractErrorMessage(archiveError)
  } finally {
    actionLoading.value = false
  }
}

async function handleRestore(): Promise<void> {
  if (actionLoading.value) {
    return
  }

  actionLoading.value = true
  formError.value = null
  successMessage.value = null

  try {
    await restoreProject()
    successMessage.value = t('project.detail.restoreSuccess')
  } catch (restoreError) {
    formError.value = extractErrorMessage(restoreError)
  } finally {
    actionLoading.value = false
  }
}

function extractErrorMessage(err: unknown): string {
  const fetchError = err as { data?: { error?: { message?: string } } }
  return fetchError.data?.error?.message ?? t('project.errors.generic')
}
</script>

<template>
  <div>
    <UiPageHeader
      :title="project?.title ?? t('project.detail.title')"
      :subtitle="project ? project.reference : t('project.detail.subtitle')"
    />

    <div v-if="status === 'loading'" class="flex justify-center py-12">
      <UiSpinner :label="t('common.loading')" />
    </div>

    <p v-else-if="error" class="text-sm text-error" role="alert">{{ error }}</p>

    <template v-else-if="project">
      <div class="mt-4 flex flex-wrap gap-3">
        <UiButton
          v-if="!editing && can('project:update') && !project.archivedAt"
          variant="secondary"
          @click="editing = true"
        >
          {{ t('project.detail.edit') }}
        </UiButton>
        <UiButton
          v-if="can('project:archive') && !project.archivedAt"
          variant="secondary"
          @click="showArchiveConfirm = true"
        >
          {{ t('project.detail.archive') }}
        </UiButton>
        <UiButton
          v-if="can('project:restore') && project.archivedAt"
          :loading="actionLoading"
          @click="handleRestore"
        >
          {{ t('project.detail.restore') }}
        </UiButton>
        <NuxtLink :to="ROUTES.PROJECTS">
          <UiButton variant="secondary">{{ t('project.detail.back') }}</UiButton>
        </NuxtLink>
      </div>

      <p v-if="successMessage" class="mt-4 text-sm text-primary" role="status">{{ successMessage }}</p>
      <p v-if="formError" class="mt-4 text-sm text-error" role="alert">{{ formError }}</p>

      <UiCard v-if="showArchiveConfirm" bordered class="mt-4 border-error/30 p-4">
        <p class="text-sm text-text">{{ t('project.detail.archiveConfirm') }}</p>
        <div class="mt-4 flex gap-3">
          <UiButton variant="secondary" :loading="actionLoading" @click="confirmArchive">
            {{ t('project.detail.archiveConfirmYes') }}
          </UiButton>
          <UiButton variant="secondary" @click="showArchiveConfirm = false">
            {{ t('project.form.cancel') }}
          </UiButton>
        </div>
      </UiCard>

      <UiCard bordered class="mt-6 p-6">
        <ProjectForm
          v-if="editing"
          mode="edit"
          :initial-project="project"
          :loading="saving"
          @submit="handleUpdate"
          @cancel="editing = false"
        />

        <div v-else class="space-y-6">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <p class="text-sm text-text-muted">{{ t('project.fields.reference') }}</p>
              <p class="font-mono text-sm font-medium text-text">{{ project.reference }}</p>
            </div>
            <div>
              <p class="text-sm text-text-muted">{{ t('project.list.columns.status') }}</p>
              <p class="font-medium text-text">{{ t(`project.status.${project.status}`) }}</p>
            </div>
            <div>
              <p class="text-sm text-text-muted">{{ t('project.fields.customer') }}</p>
              <NuxtLink
                :to="`${ROUTES.CUSTOMERS}/${project.customer.id}`"
                class="font-medium text-primary hover:underline"
              >
                {{ project.customer.displayName }}
              </NuxtLink>
            </div>
            <div>
              <p class="text-sm text-text-muted">{{ t('project.list.columns.updated') }}</p>
              <p class="text-text">
                {{ new Date(project.updatedAt).toLocaleString('nl-NL') }}
              </p>
            </div>
          </div>

          <div v-if="can('project:change_status') && !project.archivedAt" class="flex flex-wrap items-end gap-3">
            <div>
              <label for="project-status" class="mb-1 block text-sm font-medium text-text">
                {{ t('project.detail.changeStatus') }}
              </label>
              <select
                id="project-status"
                v-model="selectedStatus"
                class="rounded-md border border-border bg-surface px-3 py-2 text-sm"
              >
                <option :value="project.status">{{ t(`project.status.${project.status}`) }}</option>
                <option
                  v-for="nextStatus in allowedStatuses"
                  :key="nextStatus"
                  :value="nextStatus"
                >
                  {{ t(`project.status.${nextStatus}`) }}
                </option>
              </select>
            </div>
            <UiButton
              variant="secondary"
              :loading="actionLoading"
              :disabled="selectedStatus === project.status"
              @click="handleStatusChange"
            >
              {{ t('project.detail.applyStatus') }}
            </UiButton>
          </div>

          <div>
            <p class="text-sm text-text-muted">{{ t('project.fields.description') }}</p>
            <p class="whitespace-pre-wrap text-text">{{ project.description ?? '—' }}</p>
          </div>

          <div>
            <p class="text-sm text-text-muted">{{ t('project.form.siteAddress') }}</p>
            <p class="text-text">
              {{
                [project.siteStreet, project.siteHouseNumber, project.siteHouseNumberAddition]
                  .filter(Boolean)
                  .join(' ') || '—'
              }}
            </p>
            <p class="text-text">
              {{ [project.sitePostalCode, project.siteCity].filter(Boolean).join(' ') || '—' }}
            </p>
            <p class="text-text">{{ project.siteCountry }}</p>
          </div>

          <div>
            <p class="text-sm text-text-muted">{{ t('project.fields.internalNotes') }}</p>
            <p class="whitespace-pre-wrap text-text">{{ project.internalNotes ?? '—' }}</p>
          </div>
        </div>
      </UiCard>

      <ProjectInspectionsSection v-if="!editing" :project-id="project.id" class="mt-6" />
    </template>
  </div>
</template>
