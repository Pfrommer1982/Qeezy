<script setup lang="ts">
import { ROUTES } from '~/config/routes'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const projectId = computed(() => String(route.params.id ?? ''))

const { ensureProject } = useProject(projectId)
const { createInspection } = useInspections(projectId)
const { loadCapabilities, can } = useTenantCapabilities()

await Promise.all([ensureProject(), loadCapabilities()])

const canCreate = computed(() => can('inspection:create'))

const loading = ref(false)
const error = ref<string | null>(null)

async function handleCreate(): Promise<void> {
  if (loading.value) {
    return
  }

  loading.value = true
  error.value = null

  try {
    const inspection = await createInspection({})
    await router.push(`${ROUTES.INSPECTIONS}/${inspection.id}`)
  } catch (createError) {
    error.value = extractInspectionErrorMessage(createError, t('inspection.errors.generic'))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <UiPageHeader
      v-if="canCreate"
      :title="t('inspection.create.title')"
      :subtitle="t('inspection.create.subtitle')"
    />

    <UiCard v-if="!canCreate" bordered class="mt-6 p-6">
      <p class="text-sm text-text-muted">{{ t('inspection.errors.permissionDenied') }}</p>
    </UiCard>

    <UiCard v-else bordered class="mt-6 p-6">
      <p class="text-sm text-text-muted">
        {{ t('inspection.create.subtitle') }}
      </p>

      <p v-if="error" class="mt-4 text-sm text-error" role="alert">{{ error }}</p>

      <div class="mt-6 flex flex-wrap gap-3">
        <UiButton :loading="loading" @click="handleCreate">
          {{ t('inspection.create.submit') }}
        </UiButton>
        <NuxtLink :to="`${ROUTES.PROJECTS}/${projectId}/inspections`">
          <UiButton variant="secondary">{{ t('inspection.detail.backToList') }}</UiButton>
        </NuxtLink>
      </div>
    </UiCard>
  </div>
</template>
