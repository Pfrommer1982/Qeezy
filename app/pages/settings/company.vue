<script setup lang="ts">
const { t } = useI18n()
const { company, ensureCompany, isLoading } = useCurrentCompany()

await ensureCompany()
</script>

<template>
  <div>
    <UiPageHeader
      :title="t('company.settings.title')"
      :subtitle="t('company.settings.subtitle')"
    />

    <UiCard bordered class="mt-6 p-6">
      <div v-if="isLoading" class="flex items-center justify-center py-12">
        <UiSpinner :label="t('common.loading')" />
      </div>

      <CompanyForm
        v-else-if="company"
        mode="edit"
        :initial-company="company"
      />

      <UiEmptyState
        v-else
        :title="t('company.settings.emptyTitle')"
        :description="t('company.settings.emptyDescription')"
      />
    </UiCard>
  </div>
</template>
