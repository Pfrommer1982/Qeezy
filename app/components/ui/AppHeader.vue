<script setup lang="ts">
import { ROUTES } from '~/config/routes'
import { branding } from '~/config/branding'

const { isOpen, toggle } = useNavigation()
const { t } = useI18n()
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border bg-surface">
    <div class="flex h-14 items-center gap-3 px-4 md:px-6">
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
  </header>
</template>
