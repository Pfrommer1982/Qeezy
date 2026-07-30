<script setup lang="ts">
import { ROUTES } from '~/config/routes'

const { t } = useI18n()
const router = useRouter()
const { createCustomer } = useCustomers()
const { loadCapabilities, can } = useTenantCapabilities()

await loadCapabilities()

if (!can('customer:create')) {
  await navigateTo(ROUTES.UNAUTHORIZED)
}

const loading = ref(false)
const error = ref<string | null>(null)

async function handleSubmit(payload: Record<string, unknown>): Promise<void> {
  if (loading.value) {
    return
  }

  loading.value = true
  error.value = null

  try {
    const customer = await createCustomer(payload as never)
    await router.push(`${ROUTES.CUSTOMERS}/${customer.id}`)
  } catch (submitError) {
    error.value = extractErrorMessage(submitError)
  } finally {
    loading.value = false
  }
}

function handleCancel(): void {
  void router.push(ROUTES.CUSTOMERS)
}

function extractErrorMessage(err: unknown): string {
  const fetchError = err as { data?: { error?: { message?: string } } }
  return fetchError.data?.error?.message ?? t('customer.errors.generic')
}
</script>

<template>
  <div>
    <UiPageHeader
      :title="t('customer.create.title')"
      :subtitle="t('customer.create.subtitle')"
    />

    <UiCard bordered class="mt-6 p-6">
      <p v-if="error" class="mb-4 text-sm text-error" role="alert">
        {{ error }}
      </p>

      <CustomerForm
        mode="create"
        :loading="loading"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />
    </UiCard>
  </div>
</template>
