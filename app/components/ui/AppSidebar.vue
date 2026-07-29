<script setup lang="ts">
const { items } = useNavigation()
const { t } = useI18n()
</script>

<template>
  <aside class="hidden w-64 shrink-0 border-r border-border bg-surface md:block">
    <nav :aria-label="t('nav.main')" class="flex flex-col gap-1 p-4">
      <UiNavLink
        v-for="item in items"
        :key="item.path"
        :to="item.path"
        :label="item.label"
        :icon="item.icon"
      />
    </nav>
  </aside>
</template>
