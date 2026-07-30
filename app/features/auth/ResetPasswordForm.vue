<script setup lang="ts">
import { ROUTES } from '~/config/routes'

const { t } = useI18n()
const { resetPassword, initRecovery, checkRecoveryStatus, loading, error, clearError } = useAuth()
const router = useRouter()
const route = useRoute()

const password = ref('')
const confirmPassword = ref('')
const localError = ref<string | null>(null)
const recoveryReady = ref(false)
const recoveryChecked = ref(false)

function parseRecoveryHash(): { accessToken: string; refreshToken: string } | null {
  if (!import.meta.client) {
    return null
  }

  const hash = route.hash.startsWith('#') ? route.hash.slice(1) : route.hash
  const params = new URLSearchParams(hash)
  const accessToken = params.get('access_token')
  const refreshToken = params.get('refresh_token')
  const type = params.get('type')

  if (accessToken && refreshToken && type === 'recovery') {
    return { accessToken, refreshToken }
  }

  return null
}

async function initializeRecovery(): Promise<void> {
  const hashTokens = parseRecoveryHash()

  if (hashTokens) {
    window.history.replaceState(null, '', route.path)
    const initialized = await initRecovery(hashTokens.accessToken, hashTokens.refreshToken)
    recoveryReady.value = initialized
    recoveryChecked.value = true
    return
  }

  recoveryReady.value = await checkRecoveryStatus()
  recoveryChecked.value = true
}

onMounted(() => {
  void initializeRecovery()
})

async function handleSubmit(): Promise<void> {
  clearError()
  localError.value = null

  if (password.value !== confirmPassword.value) {
    localError.value = t('auth.resetPassword.passwordMismatch')
    return
  }

  if (!recoveryReady.value) {
    localError.value = t('auth.resetPassword.invalidLink')
    return
  }

  const success = await resetPassword(password.value)

  if (success) {
    await router.push(ROUTES.LOGIN)
  }
}

const displayError = computed(() => localError.value ?? error.value)
</script>

<template>
  <UiCard bordered class="p-6">
    <h1 id="reset-password-heading" class="text-xl font-semibold text-text">
      {{ t('auth.resetPassword.title') }}
    </h1>
    <p class="mt-1 text-sm text-text-muted">
      {{ t('auth.resetPassword.subtitle') }}
    </p>

    <div v-if="recoveryChecked && !recoveryReady" class="mt-6">
      <p class="text-sm text-error" role="alert">
        {{ t('auth.resetPassword.invalidLink') }}
      </p>
      <p class="mt-4 text-center text-sm text-text-muted">
        <NuxtLink
          :to="ROUTES.FORGOT_PASSWORD"
          class="font-medium text-primary underline-offset-2 hover:underline"
        >
          {{ t('auth.resetPassword.requestNewLink') }}
        </NuxtLink>
      </p>
    </div>

    <form
      v-else-if="recoveryReady"
      class="mt-6 space-y-4"
      aria-labelledby="reset-password-heading"
      @submit.prevent="handleSubmit"
    >
      <UiInput
        id="reset-password-new"
        v-model="password"
        :label="t('auth.resetPassword.password')"
        type="password"
        :placeholder="t('auth.resetPassword.passwordPlaceholder')"
        autocomplete="new-password"
        required
      />
      <UiInput
        id="reset-password-confirm"
        v-model="confirmPassword"
        :label="t('auth.resetPassword.confirmPassword')"
        type="password"
        :placeholder="t('auth.resetPassword.confirmPasswordPlaceholder')"
        autocomplete="new-password"
        required
      />

      <p v-if="displayError" class="text-sm text-error" role="alert">
        {{ displayError }}
      </p>

      <UiButton type="submit" class="w-full" :loading="loading">
        {{ t('auth.resetPassword.submit') }}
      </UiButton>
    </form>
  </UiCard>
</template>
