<script setup lang="ts">
import { ROUTES } from '~/config/routes'
import type { CustomerListResponse } from '~/types/customer'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const requestFetch = useRequestFetch()
const { createProject } = useProjects()
const { loadCapabilities, can } = useTenantCapabilities()

await loadCapabilities()

if (!can('project:create')) {
  await navigateTo(ROUTES.UNAUTHORIZED)
}

const presetCustomerId =
  typeof route.query.customerId === 'string' ? route.query.customerId : null

const customers = ref<CustomerListResponse['items']>([])
const loading = ref(false)
const error = ref<string | null>(null)

try {
  const response = await requestFetch<CustomerListResponse>('/api/customers', {
    query: { pageSize: '100', archived: 'active' },
  })
  customers.value = response.items
} catch {
  customers.value = []
}

async function handleSubmit(payload: Record<string, unknown>): Promise<void> {
  if (loading.value) {
    return
  }

  loading.value = true
  error.value = null

  try {
    const project = await createProject(payload as never)
    await router.push(`${ROUTES.PROJECTS}/${project.id}`)
  } catch (submitError) {
    error.value = extractErrorMessage(submitError)
  } finally {
    loading.value = false
  }
}

function handleCancel(): void {
  if (presetCustomerId) {
    void router.push(`${ROUTES.CUSTOMERS}/${presetCustomerId}`)
    return
  }
  void router.push(ROUTES.PROJECTS)
}

function extractErrorMessage(err: unknown): string {
  const fetchError = err as { data?: { error?: { message?: string } } }
  return fetchError.data?.error?.message ?? t('project.errors.generic')
}
</script>

<template>
  <div>
    <UiPageHeader :title="t('project.create.title')" :subtitle="t('project.create.subtitle')" />

    <UiCard bordered class="mt-6 p-6">
      <p v-if="error" class="mb-4 text-sm text-error" role="alert">{{ error }}</p>

      <ProjectForm
        mode="create"
        :customers="customers"
        :preset-customer-id="presetCustomerId"
        :loading="loading"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />
    </UiCard>
  </div>
</template>
