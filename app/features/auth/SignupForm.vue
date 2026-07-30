<script setup lang="ts">
import { ROUTES } from '~/config/routes'

const { t } = useI18n()
const { signup, loading, error, clearError } = useAuth()
const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')

async function handleSubmit(): Promise<void> {
  clearError()
  const success = await signup(email.value, password.value, name.value || undefined)
  if (success) {
    await router.push(ROUTES.COMPANY_ONBOARDING)
  }
}
</script>

<template>
  <UiCard bordered class="p-6">
    <h1 id="signup-heading" class="text-xl font-semibold text-text">
      {{ t('auth.signup.title') }}
    </h1>
    <p class="mt-1 text-sm text-text-muted">
      {{ t('auth.signup.subtitle') }}
    </p>

    <div class="mt-6 space-y-4">
      <GoogleSignInButton />

      <div class="relative flex items-center py-1">
        <div class="flex-1 border-t border-border" />
        <span class="px-3 text-xs text-text-muted">{{ t('auth.oauth.divider') }}</span>
        <div class="flex-1 border-t border-border" />
      </div>
    </div>

    <form class="mt-4 space-y-4" aria-labelledby="signup-heading" @submit.prevent="handleSubmit">
      <UiInput
        id="signup-name"
        v-model="name"
        :label="t('auth.signup.name')"
        type="text"
        :placeholder="t('auth.signup.namePlaceholder')"
        autocomplete="name"
      />
      <UiInput
        id="signup-email"
        v-model="email"
        :label="t('auth.signup.email')"
        type="email"
        :placeholder="t('auth.signup.emailPlaceholder')"
        autocomplete="email"
        required
      />
      <UiInput
        id="signup-password"
        v-model="password"
        :label="t('auth.signup.password')"
        type="password"
        :placeholder="t('auth.signup.passwordPlaceholder')"
        autocomplete="new-password"
        required
      />

      <p v-if="error" class="text-sm text-error" role="alert">
        {{ error }}
      </p>

      <UiButton type="submit" class="w-full" :loading="loading">
        {{ t('auth.signup.submit') }}
      </UiButton>
    </form>

    <p class="mt-6 text-center text-sm text-text-muted">
      {{ t('auth.signup.hasAccount') }}
      <NuxtLink
        :to="ROUTES.LOGIN"
        class="font-medium text-primary underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {{ t('auth.signup.logIn') }}
      </NuxtLink>
    </p>
  </UiCard>
</template>
