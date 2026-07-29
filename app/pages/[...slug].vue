<script setup lang="ts">
import { ROUTES } from '~/config/routes'

definePageMeta({
  layout: 'default',
})

const { t } = useI18n()
</script>

<template>
  <UiEmptyState
    :title="t('errors.notFound.title')"
    :description="t('errors.notFound.description')"
    icon="FileQuestion"
  >
    <template #action>
      <NuxtLink :to="ROUTES.DASHBOARD">
        <UiButton variant="primary">{{ t('errors.goHome') }}</UiButton>
      </NuxtLink>
    </template>
  </UiEmptyState>
</template>
