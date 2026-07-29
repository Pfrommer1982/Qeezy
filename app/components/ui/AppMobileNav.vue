<script setup lang="ts">
const { isOpen, items, close } = useNavigation()
const { t } = useI18n()

const drawerRef = ref<HTMLElement | null>(null)

useFocusTrap(drawerRef, isOpen)

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    close()
  }
}

watch(isOpen, (open) => {
  if (import.meta.client && open) {
    document.addEventListener('keydown', handleKeydown)
  } else if (import.meta.client) {
    document.removeEventListener('keydown', handleKeydown)
  }
})

onUnmounted(() => {
  if (import.meta.client) {
    document.removeEventListener('keydown', handleKeydown)
  }
})
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen" class="fixed inset-0 z-50 md:hidden">
      <button
        type="button"
        class="absolute inset-0 bg-text/40"
        tabindex="-1"
        aria-hidden="true"
        @click="close"
      />

      <nav
        id="mobile-navigation"
        ref="drawerRef"
        :aria-label="t('nav.mobile')"
        class="absolute left-0 top-0 flex h-full w-72 flex-col gap-1 bg-surface p-4 shadow-xl"
      >
        <div class="mb-4 flex items-center justify-between">
          <span class="text-lg font-semibold text-text">{{ t('nav.menu') }}</span>
          <button
            type="button"
            class="inline-flex h-11 w-11 items-center justify-center rounded-lg hover:bg-surface-muted"
            :aria-label="t('nav.closeMenu')"
            @click="close"
          >
            <UiIcon name="X" decorative />
          </button>
        </div>

        <UiNavLink
          v-for="item in items"
          :key="item.path"
          :to="item.path"
          :label="item.label"
          :icon="item.icon"
          @navigate="close"
        />
      </nav>
    </div>
  </Teleport>
</template>
