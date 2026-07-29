<script setup lang="ts">
import type { NuxtError } from '#app'
import { ROUTES } from '~/config/routes'

const props = defineProps<{
  error: NuxtError
}>()

const { t } = useI18n()

const statusCode = computed(() => props.error.statusCode ?? 500)

const errorTitle = computed(() => {
  if (statusCode.value === 404) {
    return t('errors.404.title')
  }
  if (statusCode.value >= 500) {
    return t('errors.500.title')
  }
  return t('errors.generic.title')
})

const errorDescription = computed(() => {
  if (statusCode.value === 404) {
    return t('errors.404.description')
  }
  if (statusCode.value >= 500) {
    return t('errors.500.description')
  }
  return props.error.statusMessage ?? t('errors.generic.description')
})

function handleGoHome(): void {
  clearError({ redirect: ROUTES.DASHBOARD })
}
</script>

<template>
  <div
    class="flex min-h-screen flex-col items-center justify-center bg-surface-muted px-4"
    role="alert"
  >
    <UiEmptyState :title="errorTitle" :description="errorDescription" icon="AlertCircle">
      <template #action>
        <UiButton variant="primary" @click="handleGoHome">
          {{ t('errors.goHome') }}
        </UiButton>
      </template>
    </UiEmptyState>
  </div>
</template>
