<script setup lang="ts">
interface Props {
  title: string
  description?: string
  icon?: 'AlertCircle' | 'FileQuestion'
}

withDefaults(defineProps<Props>(), {
  icon: 'FileQuestion',
  description: undefined,
})
</script>

<template>
  <div class="flex flex-col items-center px-4 py-12 text-center">
    <UiIcon :name="icon" size="lg" class="mb-4 text-text-muted" decorative />
    <h2 class="text-lg font-semibold text-text">{{ title }}</h2>
    <p v-if="description" class="mt-2 max-w-md text-sm text-text-muted">
      {{ description }}
    </p>
    <div v-if="$slots.action" class="mt-6">
      <slot name="action" />
    </div>
  </div>
</template>
