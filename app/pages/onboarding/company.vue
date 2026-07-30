<script setup lang="ts">
import { ROUTES } from '~/config/routes'
import { resolvePostLoginPath } from '~/utils/auth-routes'

definePageMeta({
  layout: 'minimal',
})

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { isAuthenticated } = useSession()
const { hasCompany, ensureCompany, isLoading } = useCurrentCompany()

await ensureCompany()

async function handleSuccess(): Promise<void> {
  const redirect = resolvePostLoginPath(
    typeof route.query.redirect === 'string' ? route.query.redirect : undefined,
    ROUTES.DASHBOARD,
  )
  await router.push(redirect)
}
</script>

<template>
  <UiCard bordered class="p-6">
    <div v-if="isLoading" class="flex items-center justify-center py-12">
      <UiSpinner :label="t('common.loading')" />
    </div>

    <template v-else-if="isAuthenticated && !hasCompany">
      <h1 id="company-onboarding-heading" class="text-xl font-semibold text-text">
        {{ t('company.onboarding.title') }}
      </h1>
      <p class="mt-1 text-sm text-text-muted">
        {{ t('company.onboarding.subtitle') }}
      </p>

      <div class="mt-6">
        <CompanyForm mode="create" @success="handleSuccess" />
      </div>
    </template>

    <UiEmptyState
      v-else
      :title="t('company.onboarding.unavailableTitle')"
      :description="t('company.onboarding.unavailableDescription')"
    />
  </UiCard>
</template>
