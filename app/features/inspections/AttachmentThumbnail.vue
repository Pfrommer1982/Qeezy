<script setup lang="ts">
const props = defineProps<{
  attachmentId: string
  alt: string
}>()

const requestFetch = useRequestFetch()
const previewUrl = ref<string | null>(null)
const failed = ref(false)

onMounted(async () => {
  try {
    const response = await requestFetch<{ signedUrl: string }>(
      `/api/attachments/${props.attachmentId}/signed-url`,
    )
    previewUrl.value = response.signedUrl
  } catch {
    failed.value = true
  }
})
</script>

<template>
  <img
    v-if="previewUrl"
    :src="previewUrl"
    :alt="alt"
    class="h-full w-full object-cover"
    loading="lazy"
  >
  <span v-else-if="failed" class="text-xs text-text-muted">—</span>
  <span v-else class="text-xs text-text-muted">…</span>
</template>
