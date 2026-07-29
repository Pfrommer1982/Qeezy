<script setup lang="ts">
import { cn } from '~/utils/cn'

interface Props {
  bordered?: boolean
}

withDefaults(defineProps<Props>(), {
  bordered: false,
})
</script>

<template>
  <article
    class="rounded-lg bg-surface p-4 shadow-sm"
    :class="cn(bordered && 'border border-border')"
  >
    <header v-if="$slots.header" class="mb-4 border-b border-border pb-4">
      <slot name="header" />
    </header>
    <slot />
    <footer v-if="$slots.footer" class="mt-4 border-t border-border pt-4">
      <slot name="footer" />
    </footer>
  </article>
</template>
