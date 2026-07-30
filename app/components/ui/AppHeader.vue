<script setup lang="ts">
import { ROUTES } from '~/config/routes'
import { branding } from '~/config/branding'

const { isOpen, toggle } = useNavigation()
const { t } = useI18n()
const { isAuthenticated } = useCurrentUser()
const { logout, loading } = useAuth()
const router = useRouter()

async function handleLogout(): Promise<void> {
  await logout()
  await router.push(ROUTES.LOGIN)
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border bg-surface">
    <div class="flex h-14 items-center justify-between gap-3 px-4 md:px-6">
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="inline-flex h-11 w-11 items-center justify-center rounded-lg text-text hover:bg-surface-muted md:hidden"
          :aria-label="t('nav.openMenu')"
          aria-controls="mobile-navigation"
          :aria-expanded="isOpen"
          @click="toggle"
        >
          <UiIcon name="Menu" decorative />
        </button>

        <NuxtLink :to="ROUTES.DASHBOARD" class="text-lg font-semibold text-text">
          {{ branding.name }}
        </NuxtLink>
      </div>

      <UiButton
        v-if="isAuthenticated"
        variant="ghost"
        size="sm"
        :loading="loading"
        @click="handleLogout"
      >
        {{ t('auth.logout') }}
      </UiButton>
    </div>
  </header>
</template>
