<script setup lang="ts">
import { ROUTES } from '~/config/routes'

const props = defineProps<{
  customerId: string
}>()

const { t } = useI18n()
const { list, status, error } = useProjects({ customerId: props.customerId })
const { loadCapabilities, can } = useTenantCapabilities()

await loadCapabilities()
</script>

<template>
  <UiCard bordered class="p-4 sm:p-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="text-lg font-semibold text-text">{{ t('project.customerSection.title') }}</h2>
        <p class="text-sm text-text-muted">{{ t('project.customerSection.subtitle') }}</p>
      </div>

      <NuxtLink
        v-if="can('project:create')"
        :to="`${ROUTES.PROJECTS}/new?customerId=${customerId}`"
      >
        <UiButton variant="secondary">{{ t('project.customerSection.create') }}</UiButton>
      </NuxtLink>
    </div>

    <div v-if="status === 'loading'" class="flex justify-center py-8">
      <UiSpinner :label="t('common.loading')" />
    </div>

    <p v-else-if="error" class="mt-4 text-sm text-error" role="alert">{{ error }}</p>

    <UiEmptyState
      v-else-if="list && list.items.length === 0"
      class="mt-4"
      :title="t('project.customerSection.emptyTitle')"
      :description="t('project.customerSection.emptyDescription')"
    />

    <ul v-else-if="list" class="mt-4 divide-y divide-border">
      <li v-for="project in list.items" :key="project.id" class="py-3">
        <NuxtLink
          :to="`${ROUTES.PROJECTS}/${project.id}`"
          class="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p class="font-medium text-primary">{{ project.title }}</p>
            <p class="font-mono text-xs text-text-muted">{{ project.reference }}</p>
          </div>
          <div class="text-sm text-text-muted">
            {{ t(`project.status.${project.status}`) }}
          </div>
        </NuxtLink>
      </li>
    </ul>
  </UiCard>
</template>
