<script setup lang="ts">
const { t } = useI18n()
const { loginWithGoogle, loading } = useAuth()
</script>

<template>
  <UiButton
    type="button"
    variant="secondary"
    class="w-full"
    :loading="loading"
    @click="loginWithGoogle"
  >
    {{ t('auth.oauth.google') }}
  </UiButton>
</template>
