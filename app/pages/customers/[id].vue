<script setup lang="ts">
import { ROUTES } from '~/config/routes'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const customerId = computed(() => String(route.params.id ?? ''))

const {
  customer,
  status,
  error,
  ensureCustomer,
  updateCustomer,
  archiveCustomer,
  restoreCustomer,
} = useCustomer(customerId)
const { loadCapabilities, can } = useTenantCapabilities()

await Promise.all([ensureCustomer(), loadCapabilities()])

const editing = ref(false)
const saving = ref(false)
const actionLoading = ref(false)
const formError = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const showArchiveConfirm = ref(false)

async function handleUpdate(payload: Record<string, unknown>): Promise<void> {
  if (saving.value) {
    return
  }

  saving.value = true
  formError.value = null
  successMessage.value = null

  try {
    await updateCustomer(payload as never)
    editing.value = false
    successMessage.value = t('customer.detail.updateSuccess')
  } catch (updateError) {
    formError.value = extractErrorMessage(updateError)
  } finally {
    saving.value = false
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
    await archiveCustomer()
    showArchiveConfirm.value = false
    successMessage.value = t('customer.detail.archiveSuccess')
    await router.push({ path: ROUTES.CUSTOMERS, query: { archived: 'archived' } })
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
    await restoreCustomer()
    successMessage.value = t('customer.detail.restoreSuccess')
  } catch (restoreError) {
    formError.value = extractErrorMessage(restoreError)
  } finally {
    actionLoading.value = false
  }
}

function extractErrorMessage(err: unknown): string {
  const fetchError = err as { data?: { error?: { message?: string } } }
  return fetchError.data?.error?.message ?? t('customer.errors.generic')
}
</script>

<template>
  <div>
    <UiPageHeader
      :title="customer?.displayName ?? t('customer.detail.title')"
      :subtitle="t('customer.detail.subtitle')"
    />

    <div v-if="status === 'loading'" class="flex justify-center py-12">
      <UiSpinner :label="t('common.loading')" />
    </div>

    <p v-else-if="error" class="text-sm text-error" role="alert">
      {{ error }}
    </p>

    <template v-else-if="customer">
      <div class="mt-4 flex flex-wrap gap-3">
        <UiButton
          v-if="!editing && can('customer:update') && !customer.archivedAt"
          variant="secondary"
          @click="editing = true"
        >
          {{ t('customer.detail.edit') }}
        </UiButton>
        <UiButton
          v-if="can('customer:archive') && !customer.archivedAt"
          variant="secondary"
          @click="showArchiveConfirm = true"
        >
          {{ t('customer.detail.archive') }}
        </UiButton>
        <UiButton
          v-if="can('customer:restore') && customer.archivedAt"
          :loading="actionLoading"
          @click="handleRestore"
        >
          {{ t('customer.detail.restore') }}
        </UiButton>
        <NuxtLink :to="ROUTES.CUSTOMERS">
          <UiButton variant="secondary">
            {{ t('customer.detail.back') }}
          </UiButton>
        </NuxtLink>
      </div>

      <p v-if="successMessage" class="mt-4 text-sm text-primary" role="status">
        {{ successMessage }}
      </p>
      <p v-if="formError" class="mt-4 text-sm text-error" role="alert">
        {{ formError }}
      </p>

      <UiCard v-if="showArchiveConfirm" bordered class="mt-4 border-error/30 p-4">
        <p class="text-sm text-text">{{ t('customer.detail.archiveConfirm') }}</p>
        <div class="mt-4 flex gap-3">
          <UiButton variant="secondary" :loading="actionLoading" @click="confirmArchive">
            {{ t('customer.detail.archiveConfirmYes') }}
          </UiButton>
          <UiButton variant="secondary" @click="showArchiveConfirm = false">
            {{ t('customer.form.cancel') }}
          </UiButton>
        </div>
      </UiCard>

      <UiCard bordered class="mt-6 p-6">
        <CustomerForm
          v-if="editing"
          mode="edit"
          :initial-customer="customer"
          :loading="saving"
          @submit="handleUpdate"
          @cancel="editing = false"
        />

        <div v-else class="space-y-6">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <p class="text-sm text-text-muted">{{ t('customer.fields.type') }}</p>
              <p class="font-medium text-text">
                {{ customer.type === 'BUSINESS' ? t('customer.type.business') : t('customer.type.private') }}
              </p>
            </div>
            <div>
              <p class="text-sm text-text-muted">{{ t('customer.list.columns.status') }}</p>
              <p class="font-medium text-text">
                {{ customer.archivedAt ? t('customer.status.archived') : t('customer.status.active') }}
              </p>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <p class="text-sm text-text-muted">{{ t('customer.fields.email') }}</p>
              <p class="text-text">{{ customer.email ?? '—' }}</p>
            </div>
            <div>
              <p class="text-sm text-text-muted">{{ t('customer.fields.phone') }}</p>
              <p class="text-text">{{ customer.phone ?? '—' }}</p>
            </div>
            <div>
              <p class="text-sm text-text-muted">{{ t('customer.fields.secondaryPhone') }}</p>
              <p class="text-text">{{ customer.secondaryPhone ?? '—' }}</p>
            </div>
          </div>

          <div>
            <p class="text-sm text-text-muted">{{ t('customer.detail.address') }}</p>
            <p class="text-text">
              {{
                [customer.street, customer.houseNumber, customer.houseNumberAddition]
                  .filter(Boolean)
                  .join(' ') || '—'
              }}
            </p>
            <p class="text-text">
              {{ [customer.postalCode, customer.city].filter(Boolean).join(' ') || '—' }}
            </p>
            <p class="text-text">{{ customer.country }}</p>
          </div>

          <div>
            <p class="text-sm text-text-muted">{{ t('customer.fields.notes') }}</p>
            <p class="whitespace-pre-wrap text-text">{{ customer.notes ?? '—' }}</p>
          </div>

          <CustomerProjectsSection :customer-id="customer.id" />
        </div>
      </UiCard>
    </template>
  </div>
</template>
