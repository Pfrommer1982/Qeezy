<script setup lang="ts">
import { ROUTES } from '~/config/routes'

definePageMeta({
  layout: 'minimal',
})

const { t } = useI18n()
</script>

<template>
  <UiCard bordered class="p-6 text-center">
    <h1 class="text-xl font-semibold text-text">
      {{ t('auth.unauthorized.title') }}
    </h1>
    <p class="mt-2 text-sm text-text-muted">
      {{ t('auth.unauthorized.description') }}
    </p>
    <div class="mt-6 flex flex-col gap-3">
      <NuxtLink :to="ROUTES.LOGIN">
        <UiButton class="w-full">
          {{ t('auth.unauthorized.login') }}
        </UiButton>
      </NuxtLink>
      <NuxtLink :to="ROUTES.DASHBOARD">
        <UiButton variant="secondary" class="w-full">
          {{ t('auth.unauthorized.dashboard') }}
        </UiButton>
      </NuxtLink>
    </div>
  </UiCard>
</template>
