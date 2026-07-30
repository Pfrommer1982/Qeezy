<script setup lang="ts">
import { ROUTES } from '~/config/routes'

const props = defineProps<{
  projectId: string
}>()

const { t } = useI18n()
const { list, status, error } = useInspections(props.projectId)
const { loadCapabilities, can } = useTenantCapabilities()

await loadCapabilities()

const previewItems = computed(() => list.value?.items.slice(0, 5) ?? [])
</script>

<template>
  <UiCard bordered class="p-4 sm:p-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="text-lg font-semibold text-text">{{ t('inspection.projectSection.title') }}</h2>
        <p class="text-sm text-text-muted">{{ t('inspection.projectSection.subtitle') }}</p>
      </div>

      <div class="flex flex-wrap gap-2">
        <NuxtLink :to="`${ROUTES.PROJECTS}/${projectId}/inspections`">
          <UiButton variant="secondary">{{ t('inspection.list.viewAll') }}</UiButton>
        </NuxtLink>
        <NuxtLink
          v-if="can('inspection:create')"
          :to="`${ROUTES.PROJECTS}/${projectId}/inspections/new`"
        >
          <UiButton>{{ t('inspection.projectSection.create') }}</UiButton>
        </NuxtLink>
      </div>
    </div>

    <div v-if="status === 'loading'" class="flex justify-center py-8">
      <UiSpinner :label="t('common.loading')" />
    </div>

    <p v-else-if="error" class="mt-4 text-sm text-error" role="alert">{{ error }}</p>

    <UiEmptyState
      v-else-if="list && list.items.length === 0"
      class="mt-4"
      :title="t('inspection.projectSection.emptyTitle')"
      :description="t('inspection.projectSection.emptyDescription')"
    >
      <template v-if="can('inspection:create')" #action>
        <NuxtLink :to="`${ROUTES.PROJECTS}/${projectId}/inspections/new`">
          <UiButton>{{ t('inspection.projectSection.create') }}</UiButton>
        </NuxtLink>
      </template>
    </UiEmptyState>

    <ul v-else-if="list" class="mt-4 divide-y divide-border">
      <li v-for="item in previewItems" :key="item.id" class="py-3">
        <NuxtLink
          :to="`${ROUTES.INSPECTIONS}/${item.id}`"
          class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p class="font-medium text-primary">{{ item.title }}</p>
            <p class="text-xs text-text-muted">
              {{
                t('inspection.list.totals', {
                  m2: item.totalM2,
                  m: item.totalM,
                  pieces: item.totalPieces,
                })
              }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-sm text-text-muted">
            <span>{{ t(`inspection.status.${item.status}`) }}</span>
            <span>{{ item.areaCount }} {{ t('inspection.areas').toLowerCase() }}</span>
            <span>{{ new Date(item.updatedAt).toLocaleDateString('nl-NL') }}</span>
          </div>
        </NuxtLink>
      </li>
    </ul>
  </UiCard>
</template>
