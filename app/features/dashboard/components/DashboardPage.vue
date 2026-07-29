<script setup lang="ts">
import type { StatCard } from '~/features/dashboard/types/dashboard'

const { t } = useI18n()

const statCards = computed<StatCard[]>(() => [
  {
    label: t('dashboard.stats.openQuotes'),
    value: '—',
    description: t('dashboard.stats.comingSoon'),
  },
  {
    label: t('dashboard.stats.activeProjects'),
    value: '—',
    description: t('dashboard.stats.comingSoon'),
  },
  {
    label: t('dashboard.stats.thisMonth'),
    value: '—',
    description: t('dashboard.stats.comingSoon'),
  },
])

const showEmptyState = computed(() => true)
</script>

<template>
  <div class="space-y-8">
    <UiPageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.subtitle')" />

    <section v-if="!showEmptyState" aria-labelledby="dashboard-stats-heading">
      <h2 id="dashboard-stats-heading" class="sr-only">
        {{ t('dashboard.stats.heading') }}
      </h2>
      <DashboardStats :cards="statCards" />
    </section>

    <UiEmptyState
      v-else
      :title="t('dashboard.empty.title')"
      :description="t('dashboard.empty.description')"
    />
  </div>
</template>
