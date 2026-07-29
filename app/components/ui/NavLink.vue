<script setup lang="ts">
import type { NavigationIconName } from '~/config/navigation'
import { cn } from '~/utils/cn'

interface Props {
  to: string
  label: string
  icon: NavigationIconName
}

defineProps<Props>()

const emit = defineEmits<{
  navigate: []
}>()

const route = useRoute()

function isActive(path: string): boolean {
  return route.path === path
}

function handleClick(): void {
  emit('navigate')
}
</script>

<template>
  <NuxtLink
    :to="to"
    class="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    :class="
      cn(
        isActive(to)
          ? 'bg-primary/10 text-primary'
          : 'text-text-muted hover:bg-surface-muted hover:text-text',
      )
    "
    :aria-current="isActive(to) ? 'page' : undefined"
    @click="handleClick"
  >
    <UiIcon :name="icon" size="sm" decorative />
    {{ label }}
  </NuxtLink>
</template>
