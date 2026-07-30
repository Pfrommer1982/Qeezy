<script setup lang="ts">
import { ROUTES } from '~/config/routes'

const { t } = useI18n()
const { forgotPassword, loading, error, clearError } = useAuth()

const email = ref('')
const submitted = ref(false)

async function handleSubmit(): Promise<void> {
  clearError()
  const success = await forgotPassword(email.value)
  if (success) {
    submitted.value = true
  }
}
</script>

<template>
  <UiCard bordered class="p-6">
    <h1 id="forgot-password-heading" class="text-xl font-semibold text-text">
      {{ t('auth.forgotPassword.title') }}
    </h1>
    <p class="mt-1 text-sm text-text-muted">
      {{ t('auth.forgotPassword.subtitle') }}
    </p>

    <form
      v-if="!submitted"
      class="mt-6 space-y-4"
      aria-labelledby="forgot-password-heading"
      @submit.prevent="handleSubmit"
    >
      <UiInput
        id="forgot-password-email"
        v-model="email"
        :label="t('auth.forgotPassword.email')"
        type="email"
        :placeholder="t('auth.forgotPassword.emailPlaceholder')"
        autocomplete="email"
        required
      />

      <p v-if="error" class="text-sm text-error" role="alert">
        {{ error }}
      </p>

      <UiButton type="submit" class="w-full" :loading="loading">
        {{ t('auth.forgotPassword.submit') }}
      </UiButton>
    </form>

    <div v-else class="mt-6 space-y-4">
      <p class="text-sm text-text">
        {{ t('auth.forgotPassword.success') }}
      </p>
    </div>

    <p class="mt-6 text-center text-sm text-text-muted">
      <NuxtLink
        :to="ROUTES.LOGIN"
        class="font-medium text-primary underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {{ t('auth.forgotPassword.backToLogin') }}
      </NuxtLink>
    </p>
  </UiCard>
</template>
