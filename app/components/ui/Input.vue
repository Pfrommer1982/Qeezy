<script setup lang="ts">
import type { InputProps } from '~/types/ui'
import { cn } from '~/utils/cn'

const props = withDefaults(defineProps<InputProps>(), {
  modelValue: '',
  type: 'text',
  disabled: false,
  label: undefined,
  id: undefined,
  placeholder: undefined,
  error: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const inputId = computed(() => props.id ?? `input-${useId()}`)
const errorId = computed(() => `${inputId.value}-error`)

function handleInput(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="inputId" class="text-sm font-medium text-text">
      {{ label }}
    </label>
    <input
      :id="inputId"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-invalid="Boolean(error)"
      :aria-describedby="error ? errorId : undefined"
      class="h-11 w-full rounded-lg border bg-surface px-3 text-sm text-text transition-colors placeholder:text-text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
      :class="cn(error ? 'border-error' : 'border-border', error && 'focus-visible:outline-error')"
      @input="handleInput"
    />
    <p v-if="error" :id="errorId" class="text-sm text-error" role="alert">
      {{ error }}
    </p>
  </div>
</template>
