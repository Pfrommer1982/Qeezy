<script setup lang="ts">
import { ROUTES } from '~/config/routes'
import type { ProjectStatus } from '~/types/project'

const { t } = useI18n()
const { list, status, error, filters, setFilters, scheduleSearch } = useProjects()
const { loadCapabilities, can } = useTenantCapabilities()

await loadCapabilities()

const searchInput = ref(filters.value.search)

watch(
  () => filters.value.search,
  (value) => {
    searchInput.value = value
  },
)

function onSearchInput(event: Event): void {
  const value = (event.target as HTMLInputElement).value
  searchInput.value = value
  scheduleSearch(value)
}

async function changeArchived(value: 'active' | 'archived' | 'all'): Promise<void> {
  await setFilters({ archived: value, page: 1 })
}

async function changeStatus(event: Event): Promise<void> {
  const value = (event.target as HTMLSelectElement).value as ProjectStatus | ''
  await setFilters({ status: value, page: 1 })
}

async function changeSort(event: Event): Promise<void> {
  const value = (event.target as HTMLSelectElement).value
  await setFilters({ sort: value as typeof filters.value.sort, page: 1 })
}

async function goToPage(page: number): Promise<void> {
  await setFilters({ page })
}

function locationLine(project: NonNullable<typeof list.value>['items'][number]): string {
  return project.siteCity ?? project.sitePostalCode ?? '—'
}

const statusOptions: ProjectStatus[] = [
  'DRAFT',
  'INTAKE',
  'INSPECTION_PENDING',
  'READY_FOR_ESTIMATE',
  'QUOTED',
  'WON',
  'LOST',
  'COMPLETED',
  'CANCELLED',
]
</script>

<template>
  <div>
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <UiPageHeader :title="t('project.list.title')" :subtitle="t('project.list.subtitle')" />

      <NuxtLink v-if="can('project:create')" :to="`${ROUTES.PROJECTS}/new`">
        <UiButton class="shrink-0">{{ t('project.list.create') }}</UiButton>
      </NuxtLink>
    </div>

    <UiCard bordered class="mt-6 p-4 sm:p-6">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <UiInput
          id="project-search"
          :model-value="searchInput"
          :label="t('project.list.search')"
          type="search"
          autocomplete="off"
          @input="onSearchInput"
        />

        <div class="flex flex-wrap gap-3">
          <div>
            <label for="project-status-filter" class="mb-1 block text-sm font-medium text-text">
              {{ t('project.list.statusFilter') }}
            </label>
            <select
              id="project-status-filter"
              class="rounded-md border border-border bg-surface px-3 py-2 text-sm"
              :value="filters.status"
              @change="changeStatus"
            >
              <option value="">{{ t('project.list.allStatuses') }}</option>
              <option v-for="option in statusOptions" :key="option" :value="option">
                {{ t(`project.status.${option}`) }}
              </option>
            </select>
          </div>

          <div>
            <label for="project-archived-filter" class="mb-1 block text-sm font-medium text-text">
              {{ t('project.list.archivedFilter') }}
            </label>
            <select
              id="project-archived-filter"
              class="rounded-md border border-border bg-surface px-3 py-2 text-sm"
              :value="filters.archived"
              @change="changeArchived(($event.target as HTMLSelectElement).value as 'active' | 'archived' | 'all')"
            >
              <option value="active">{{ t('project.list.activeOnly') }}</option>
              <option value="archived">{{ t('project.list.archivedOnly') }}</option>
              <option value="all">{{ t('project.list.allProjects') }}</option>
            </select>
          </div>

          <div>
            <label for="project-sort" class="mb-1 block text-sm font-medium text-text">
              {{ t('project.list.sort') }}
            </label>
            <select
              id="project-sort"
              class="rounded-md border border-border bg-surface px-3 py-2 text-sm"
              :value="filters.sort"
              @change="changeSort"
            >
              <option value="newest">{{ t('project.list.sortNewest') }}</option>
              <option value="oldest">{{ t('project.list.sortOldest') }}</option>
              <option value="reference_asc">{{ t('project.list.sortReferenceAsc') }}</option>
              <option value="reference_desc">{{ t('project.list.sortReferenceDesc') }}</option>
              <option value="title_asc">{{ t('project.list.sortTitleAsc') }}</option>
              <option value="title_desc">{{ t('project.list.sortTitleDesc') }}</option>
            </select>
          </div>
        </div>
      </div>

      <div v-if="status === 'loading'" class="flex justify-center py-12">
        <UiSpinner :label="t('common.loading')" />
      </div>

      <p v-else-if="error" class="mt-6 text-sm text-error" role="alert">{{ error }}</p>

      <UiEmptyState
        v-else-if="list && list.items.length === 0"
        class="mt-6"
        :title="t('project.list.emptyTitle')"
        :description="t('project.list.emptyDescription')"
      >
        <template v-if="can('project:create')" #action>
          <NuxtLink :to="`${ROUTES.PROJECTS}/new`">
            <UiButton>{{ t('project.list.create') }}</UiButton>
          </NuxtLink>
        </template>
      </UiEmptyState>

      <div v-else-if="list" class="mt-6 overflow-x-auto">
        <table class="min-w-full text-left text-sm">
          <thead class="border-b border-border text-text-muted">
            <tr>
              <th class="px-3 py-2 font-medium">{{ t('project.list.columns.reference') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('project.list.columns.title') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('project.list.columns.customer') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('project.list.columns.status') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('project.list.columns.location') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('project.list.columns.updated') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="project in list.items"
              :key="project.id"
              class="border-b border-border/60 hover:bg-surface-muted/40"
            >
              <td class="px-3 py-3 font-mono text-xs">{{ project.reference }}</td>
              <td class="px-3 py-3">
                <NuxtLink
                  :to="`${ROUTES.PROJECTS}/${project.id}`"
                  class="font-medium text-primary hover:underline"
                >
                  {{ project.title }}
                </NuxtLink>
              </td>
              <td class="px-3 py-3">
                <NuxtLink
                  :to="`${ROUTES.CUSTOMERS}/${project.customer.id}`"
                  class="text-primary hover:underline"
                >
                  {{ project.customer.displayName }}
                </NuxtLink>
              </td>
              <td class="px-3 py-3">{{ t(`project.status.${project.status}`) }}</td>
              <td class="px-3 py-3">{{ locationLine(project) }}</td>
              <td class="px-3 py-3 text-text-muted">
                {{ new Date(project.updatedAt).toLocaleDateString('nl-NL') }}
              </td>
            </tr>
          </tbody>
        </table>

        <div
          v-if="list.totalPages > 1"
          class="mt-6 flex flex-wrap items-center justify-between gap-3"
        >
          <p class="text-sm text-text-muted">
            {{ t('project.list.pagination', { page: list.page, totalPages: list.totalPages, total: list.total }) }}
          </p>
          <div class="flex gap-2">
            <UiButton variant="secondary" :disabled="list.page <= 1" @click="goToPage(list.page - 1)">
              {{ t('project.list.previous') }}
            </UiButton>
            <UiButton
              variant="secondary"
              :disabled="list.page >= list.totalPages"
              @click="goToPage(list.page + 1)"
            >
              {{ t('project.list.next') }}
            </UiButton>
          </div>
        </div>
      </div>
    </UiCard>
  </div>
</template>
