<script setup lang="ts">
import { ROUTES } from '~/config/routes'
import type { InspectionStatus } from '~/types/inspection'

const { t } = useI18n()
const route = useRoute()
const projectId = computed(() => String(route.params.id ?? ''))

const { project, ensureProject } = useProject(projectId)
const { list, status, error, filters, setFilters, scheduleSearch } = useInspections(projectId)
const { loadCapabilities, can } = useTenantCapabilities()

await Promise.all([ensureProject(), loadCapabilities()])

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
  const value = (event.target as HTMLSelectElement).value as InspectionStatus | ''
  await setFilters({ status: value, page: 1 })
}

async function changeSort(event: Event): Promise<void> {
  const value = (event.target as HTMLSelectElement).value
  await setFilters({ sort: value as typeof filters.value.sort, page: 1 })
}

async function goToPage(page: number): Promise<void> {
  await setFilters({ page })
}

const statusOptions: InspectionStatus[] = ['DRAFT', 'READY', 'REOPENED']
</script>

<template>
  <div>
    <UiPageHeader
      :title="t('inspection.list.title')"
      :subtitle="project ? `${project.title} · ${project.reference}` : t('inspection.list.subtitle')"
    />

    <div class="mt-4 flex flex-wrap gap-3">
      <NuxtLink v-if="can('inspection:create')" :to="`${ROUTES.PROJECTS}/${projectId}/inspections/new`">
        <UiButton>{{ t('inspection.list.create') }}</UiButton>
      </NuxtLink>
      <NuxtLink :to="`${ROUTES.PROJECTS}/${projectId}`">
        <UiButton variant="secondary">{{ t('inspection.detail.back') }}</UiButton>
      </NuxtLink>
    </div>

    <UiCard bordered class="mt-6 p-4 sm:p-6">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <UiInput
          id="inspection-search"
          :model-value="searchInput"
          :label="t('inspection.list.search')"
          type="search"
          autocomplete="off"
          @input="onSearchInput"
        />

        <div class="flex flex-wrap gap-3">
          <div>
            <label for="inspection-status-filter" class="mb-1 block text-sm font-medium text-text">
              {{ t('inspection.list.statusFilter') }}
            </label>
            <select
              id="inspection-status-filter"
              class="h-11 rounded-md border border-border bg-surface px-3 py-2 text-sm"
              :value="filters.status"
              @change="changeStatus"
            >
              <option value="">{{ t('inspection.list.allStatuses') }}</option>
              <option v-for="option in statusOptions" :key="option" :value="option">
                {{ t(`inspection.status.${option}`) }}
              </option>
            </select>
          </div>

          <div>
            <label for="inspection-archived-filter" class="mb-1 block text-sm font-medium text-text">
              {{ t('inspection.list.archivedFilter') }}
            </label>
            <select
              id="inspection-archived-filter"
              class="h-11 rounded-md border border-border bg-surface px-3 py-2 text-sm"
              :value="filters.archived"
              @change="changeArchived(($event.target as HTMLSelectElement).value as 'active' | 'archived' | 'all')"
            >
              <option value="active">{{ t('inspection.list.activeOnly') }}</option>
              <option value="archived">{{ t('inspection.list.archivedOnly') }}</option>
              <option value="all">{{ t('inspection.list.allItems') }}</option>
            </select>
          </div>

          <div>
            <label for="inspection-sort" class="mb-1 block text-sm font-medium text-text">
              {{ t('inspection.list.sort') }}
            </label>
            <select
              id="inspection-sort"
              class="h-11 rounded-md border border-border bg-surface px-3 py-2 text-sm"
              :value="filters.sort"
              @change="changeSort"
            >
              <option value="newest">{{ t('inspection.list.sortNewest') }}</option>
              <option value="oldest">{{ t('inspection.list.sortOldest') }}</option>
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
        :title="t('inspection.list.emptyTitle')"
        :description="t('inspection.list.emptyDescription')"
      >
        <template v-if="can('inspection:create')" #action>
          <NuxtLink :to="`${ROUTES.PROJECTS}/${projectId}/inspections/new`">
            <UiButton>{{ t('inspection.list.create') }}</UiButton>
          </NuxtLink>
        </template>
      </UiEmptyState>

      <div v-else-if="list" class="mt-6 overflow-x-auto">
        <table class="min-w-full text-left text-sm">
          <thead class="border-b border-border text-text-muted">
            <tr>
              <th class="px-3 py-2 font-medium">{{ t('inspection.list.columns.title') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('inspection.list.columns.status') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('inspection.list.columns.areas') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('inspection.list.columns.surfaces') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('inspection.list.columns.totals') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('inspection.list.columns.updated') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in list.items"
              :key="item.id"
              class="border-b border-border/60 hover:bg-surface-muted/40"
            >
              <td class="px-3 py-3">
                <NuxtLink
                  :to="`${ROUTES.INSPECTIONS}/${item.id}`"
                  class="font-medium text-primary hover:underline"
                >
                  {{ item.title }}
                </NuxtLink>
              </td>
              <td class="px-3 py-3">{{ t(`inspection.status.${item.status}`) }}</td>
              <td class="px-3 py-3">{{ item.areaCount }}</td>
              <td class="px-3 py-3">{{ item.surfaceCount }}</td>
              <td class="px-3 py-3 text-text-muted">
                {{
                  t('inspection.list.totals', {
                    m2: item.totalM2,
                    m: item.totalM,
                    pieces: item.totalPieces,
                  })
                }}
              </td>
              <td class="px-3 py-3 text-text-muted">
                {{ new Date(item.updatedAt).toLocaleDateString('nl-NL') }}
              </td>
            </tr>
          </tbody>
        </table>

        <div
          v-if="list.totalPages > 1"
          class="mt-6 flex flex-wrap items-center justify-between gap-3"
        >
          <p class="text-sm text-text-muted">
            {{
              t('inspection.list.pagination', {
                page: list.page,
                totalPages: list.totalPages,
                total: list.total,
              })
            }}
          </p>
          <div class="flex gap-2">
            <UiButton variant="secondary" :disabled="list.page <= 1" @click="goToPage(list.page - 1)">
              {{ t('inspection.list.previous') }}
            </UiButton>
            <UiButton
              variant="secondary"
              :disabled="list.page >= list.totalPages"
              @click="goToPage(list.page + 1)"
            >
              {{ t('inspection.list.next') }}
            </UiButton>
          </div>
        </div>
      </div>
    </UiCard>
  </div>
</template>
