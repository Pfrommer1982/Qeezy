<script setup lang="ts">
import { ROUTES } from '~/config/routes'

const { t } = useI18n()
const { login, loading, error, clearError, resolveLoginRedirect } = useAuth()
const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')

const oauthError = computed(() => route.query.error === 'oauth')
const oauthReason = computed(() =>
  typeof route.query.reason === 'string' ? route.query.reason : null,
)

const oauthErrorMessage = computed(() => {
  if (!oauthError.value) return null

  const reason = oauthReason.value
  if (reason?.includes(':')) {
    const message = reason.split(':').slice(1).join(':')
    if (message) return message
  }

  if (reason === 'AUTH_EMAIL_NOT_CONFIRMED') {
    return t('auth.errors.emailNotConfirmed')
  }

  return t('auth.oauth.error')
})

async function handleSubmit(): Promise<void> {
  clearError()
  const success = await login(email.value, password.value)
  if (success) {
    await router.push(resolveLoginRedirect(route, ROUTES.DASHBOARD))
  }
}
</script>

<template>
  <UiCard bordered class="p-6">
    <h1 id="login-heading" class="text-xl font-semibold text-text">
      {{ t('auth.login.title') }}
    </h1>
    <p class="mt-1 text-sm text-text-muted">
      {{ t('auth.login.subtitle') }}
    </p>

    <div class="mt-6 space-y-4">
      <GoogleSignInButton />

      <div class="relative flex items-center py-1">
        <div class="flex-1 border-t border-border" />
        <span class="px-3 text-xs text-text-muted">{{ t('auth.oauth.divider') }}</span>
        <div class="flex-1 border-t border-border" />
      </div>
    </div>

    <form class="mt-4 space-y-4" aria-labelledby="login-heading" @submit.prevent="handleSubmit">
      <UiInput
        id="login-email"
        v-model="email"
        :label="t('auth.login.email')"
        type="email"
        :placeholder="t('auth.login.emailPlaceholder')"
        autocomplete="email"
        required
      />
      <UiInput
        id="login-password"
        v-model="password"
        :label="t('auth.login.password')"
        type="password"
        :placeholder="t('auth.login.passwordPlaceholder')"
        autocomplete="current-password"
        required
      />

      <p v-if="oauthErrorMessage" class="text-sm text-error" role="alert">
        {{ oauthErrorMessage }}
      </p>

      <p v-if="error" class="text-sm text-error" role="alert">
        {{ error }}
      </p>

      <UiButton type="submit" class="w-full" :loading="loading">
        {{ t('auth.login.submit') }}
      </UiButton>
    </form>

    <div class="mt-6 space-y-2 text-center text-sm text-text-muted">
      <p>
        <NuxtLink
          :to="ROUTES.FORGOT_PASSWORD"
          class="font-medium text-primary underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {{ t('auth.login.forgotPassword') }}
        </NuxtLink>
      </p>
      <p>
        {{ t('auth.login.noAccount') }}
        <NuxtLink
          :to="ROUTES.SIGNUP"
          class="font-medium text-primary underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {{ t('auth.login.signUp') }}
        </NuxtLink>
      </p>
    </div>
  </UiCard>
</template>
