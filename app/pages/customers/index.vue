<script setup lang="ts">
import { ROUTES } from '~/config/routes'

const { t } = useI18n()
const { list, status, error, filters, setFilters, scheduleSearch } = useCustomers()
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

async function changeSort(event: Event): Promise<void> {
  const value = (event.target as HTMLSelectElement).value
  await setFilters({ sort: value as typeof filters.value.sort, page: 1 })
}

async function goToPage(page: number): Promise<void> {
  await setFilters({ page })
}

function contactLine(customer: NonNullable<typeof list.value>['items'][number]): string {
  return customer.email ?? customer.phone ?? '—'
}
</script>

<template>
  <div>
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <UiPageHeader
        :title="t('customer.list.title')"
        :subtitle="t('customer.list.subtitle')"
      />

      <NuxtLink v-if="can('customer:create')" :to="`${ROUTES.CUSTOMERS}/new`">
        <UiButton class="shrink-0">
          {{ t('customer.list.create') }}
        </UiButton>
      </NuxtLink>
    </div>

    <UiCard bordered class="mt-6 p-4 sm:p-6">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <UiInput
          id="customer-search"
          :model-value="searchInput"
          :label="t('customer.list.search')"
          type="search"
          autocomplete="off"
          @input="onSearchInput"
        />

        <div class="flex flex-wrap gap-3">
          <div>
            <label for="customer-archived-filter" class="mb-1 block text-sm font-medium text-text">
              {{ t('customer.list.archivedFilter') }}
            </label>
            <select
              id="customer-archived-filter"
              class="rounded-md border border-border bg-surface px-3 py-2 text-sm"
              :value="filters.archived"
              @change="changeArchived(($event.target as HTMLSelectElement).value as 'active' | 'archived' | 'all')"
            >
              <option value="active">{{ t('customer.list.activeOnly') }}</option>
              <option value="archived">{{ t('customer.list.archivedOnly') }}</option>
              <option value="all">{{ t('customer.list.allCustomers') }}</option>
            </select>
          </div>

          <div>
            <label for="customer-sort" class="mb-1 block text-sm font-medium text-text">
              {{ t('customer.list.sort') }}
            </label>
            <select
              id="customer-sort"
              class="rounded-md border border-border bg-surface px-3 py-2 text-sm"
              :value="filters.sort"
              @change="changeSort"
            >
              <option value="name_asc">{{ t('customer.list.sortNameAsc') }}</option>
              <option value="name_desc">{{ t('customer.list.sortNameDesc') }}</option>
              <option value="newest">{{ t('customer.list.sortNewest') }}</option>
              <option value="oldest">{{ t('customer.list.sortOldest') }}</option>
            </select>
          </div>
        </div>
      </div>

      <div v-if="status === 'loading'" class="flex justify-center py-12">
        <UiSpinner :label="t('common.loading')" />
      </div>

      <p v-else-if="error" class="mt-6 text-sm text-error" role="alert">
        {{ error }}
      </p>

      <UiEmptyState
        v-else-if="list && list.items.length === 0"
        class="mt-6"
        :title="t('customer.list.emptyTitle')"
        :description="t('customer.list.emptyDescription')"
      >
        <template v-if="can('customer:create')" #action>
          <NuxtLink :to="`${ROUTES.CUSTOMERS}/new`">
            <UiButton>
              {{ t('customer.list.create') }}
            </UiButton>
          </NuxtLink>
        </template>
      </UiEmptyState>

      <div v-else-if="list" class="mt-6 overflow-x-auto">
        <table class="min-w-full text-left text-sm">
          <thead class="border-b border-border text-text-muted">
            <tr>
              <th class="px-3 py-2 font-medium">{{ t('customer.list.columns.name') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('customer.list.columns.type') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('customer.list.columns.contact') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('customer.list.columns.city') }}</th>
              <th class="px-3 py-2 font-medium">{{ t('customer.list.columns.status') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="customer in list.items"
              :key="customer.id"
              class="border-b border-border/60 hover:bg-surface-muted/40"
            >
              <td class="px-3 py-3">
                <NuxtLink
                  :to="`${ROUTES.CUSTOMERS}/${customer.id}`"
                  class="font-medium text-primary hover:underline"
                >
                  {{ customer.displayName }}
                </NuxtLink>
              </td>
              <td class="px-3 py-3">
                {{ customer.type === 'BUSINESS' ? t('customer.type.business') : t('customer.type.private') }}
              </td>
              <td class="px-3 py-3">{{ contactLine(customer) }}</td>
              <td class="px-3 py-3">{{ customer.city ?? '—' }}</td>
              <td class="px-3 py-3">
                <span
                  v-if="customer.archivedAt"
                  class="rounded-full bg-surface-muted px-2 py-1 text-xs text-text-muted"
                >
                  {{ t('customer.status.archived') }}
                </span>
                <span v-else class="text-text-muted">—</span>
              </td>
            </tr>
          </tbody>
        </table>

        <div
          v-if="list.totalPages > 1"
          class="mt-6 flex flex-wrap items-center justify-between gap-3"
        >
          <p class="text-sm text-text-muted">
            {{ t('customer.list.pagination', { page: list.page, totalPages: list.totalPages, total: list.total }) }}
          </p>
          <div class="flex gap-2">
            <UiButton
              variant="secondary"
              :disabled="list.page <= 1"
              @click="goToPage(list.page - 1)"
            >
              {{ t('customer.list.previous') }}
            </UiButton>
            <UiButton
              variant="secondary"
              :disabled="list.page >= list.totalPages"
              @click="goToPage(list.page + 1)"
            >
              {{ t('customer.list.next') }}
            </UiButton>
          </div>
        </div>
      </div>
    </UiCard>
  </div>
</template>
