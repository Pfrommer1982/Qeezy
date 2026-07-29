<script setup lang="ts">
import type { UiSize } from '~/types/ui'
import type { IconName } from '~/config/icons'
import { iconRegistry } from '~/config/icons'
import { cn } from '~/utils/cn'

interface Props {
  name: IconName
  size?: UiSize
  label?: string
  decorative?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  decorative: true,
  label: undefined,
})

const sizeClasses: Record<UiSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
}

const IconComponent = computed(() => iconRegistry[props.name])
</script>

<template>
  <component
    :is="IconComponent"
    :class="cn('shrink-0', sizeClasses[size])"
    :aria-hidden="decorative && !label ? true : undefined"
    :aria-label="label"
    :role="label ? 'img' : undefined"
  />
</template>
