<script setup lang="ts">
import type { StatCard } from '~/features/dashboard/types/dashboard'

interface Props {
  cards: StatCard[]
}

defineProps<Props>()
</script>

<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <UiCard v-for="card in cards" :key="card.label" bordered>
      <p class="text-sm text-text-muted">{{ card.label }}</p>
      <p class="mt-2 text-3xl font-semibold text-text">{{ card.value }}</p>
      <p v-if="card.description" class="mt-1 text-xs text-text-muted">
        {{ card.description }}
      </p>
    </UiCard>
  </div>
</template>
