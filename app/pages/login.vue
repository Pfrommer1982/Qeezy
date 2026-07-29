<script setup lang="ts">
import { ROUTES } from '~/config/routes'

definePageMeta({
  layout: 'minimal',
})

const { t } = useI18n()

const email = ref('')
const password = ref('')
</script>

<template>
  <UiCard bordered class="p-6">
    <h1 id="login-heading" class="text-xl font-semibold text-text">
      {{ t('login.title') }}
    </h1>
    <p class="mt-1 text-sm text-text-muted">
      {{ t('login.placeholderNotice') }}
    </p>

    <form class="mt-6 space-y-4" aria-labelledby="login-heading" @submit.prevent>
      <UiInput
        id="login-email"
        v-model="email"
        :label="t('login.email')"
        type="email"
        :placeholder="t('login.emailPlaceholder')"
        autocomplete="off"
      />
      <UiInput
        id="login-password"
        v-model="password"
        :label="t('login.password')"
        type="password"
        :placeholder="t('login.passwordPlaceholder')"
        autocomplete="off"
      />

      <UiButton type="submit" class="w-full" disabled>
        {{ t('login.submit') }}
      </UiButton>
    </form>

    <p class="mt-6 text-center text-sm text-text-muted">
      <NuxtLink
        :to="ROUTES.DASHBOARD"
        class="font-medium text-primary underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {{ t('login.toDashboard') }}
      </NuxtLink>
    </p>
  </UiCard>
</template>
