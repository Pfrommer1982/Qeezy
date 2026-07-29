<script setup lang="ts">
import { branding } from '~/config/branding'
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-surface-muted px-4 py-8">
    <main class="w-full max-w-md">
      <div class="mb-8 text-center">
        <p class="text-2xl font-semibold text-text">{{ branding.name }}</p>
        <p class="mt-1 text-sm text-text-muted">{{ branding.tagline }}</p>
      </div>
      <slot />
    </main>
  </div>
</template>
