<script setup lang="ts">
import type { UiSize } from '~/types/ui'
import { cn } from '~/utils/cn'

interface Props {
  size?: UiSize
}

withDefaults(defineProps<Props>(), {
  size: 'md',
})

const sizeClasses: Record<UiSize, string> = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-[3px]',
}
</script>

<template>
  <span
    role="status"
    aria-label="Laden"
    class="inline-block animate-spin rounded-full border-current border-t-transparent motion-reduce:animate-none"
    :class="cn(sizeClasses[size])"
  />
</template>
