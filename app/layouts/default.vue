<script setup lang="ts">
import { branding } from '~/config/branding'

const { t } = useI18n()
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:shadow-lg"
    >
      {{ t('nav.skipToContent') }}
    </a>

    <UiAppHeader />
    <UiAppMobileNav />

    <div class="flex flex-1">
      <UiAppSidebar />
      <main id="main-content" class="flex-1 overflow-y-auto p-4 md:p-6">
        <slot />
      </main>
    </div>

    <footer
      class="border-t border-border bg-surface px-4 py-3 text-center text-xs text-text-muted md:px-6"
    >
      © {{ new Date().getFullYear() }} {{ branding.name }}
    </footer>
  </div>
</template>
