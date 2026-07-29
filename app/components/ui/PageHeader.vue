<script setup lang="ts">
import type { PageHeaderProps } from '~/types/ui'

withDefaults(defineProps<PageHeaderProps>(), {
  headingLevel: 'h1',
  subtitle: undefined,
})
</script>

<template>
  <div
    class="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-center md:justify-between"
  >
    <div>
      <component :is="headingLevel" class="text-2xl font-semibold text-text">
        {{ title }}
      </component>
      <p v-if="subtitle" class="mt-1 text-sm text-text-muted">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.action" class="shrink-0">
      <slot name="action" />
    </div>
  </div>
</template>
