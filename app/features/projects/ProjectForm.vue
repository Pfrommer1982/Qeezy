<script setup lang="ts">
import type { CustomerResponse } from '~/types/customer'
import type { ProjectResponse, ProjectWorkType } from '~/types/project'

const props = withDefaults(
  defineProps<{
    mode: 'create' | 'edit'
    initialProject?: ProjectResponse | null
    customers?: CustomerResponse[]
    presetCustomerId?: string | null
    submitLabel?: string
    loading?: boolean
  }>(),
  {
    initialProject: null,
    customers: () => [],
    presetCustomerId: null,
    submitLabel: undefined,
    loading: false,
  },
)

const emit = defineEmits<{
  submit: [payload: Record<string, unknown>]
  cancel: []
}>()

const { t } = useI18n()

const customerId = ref(props.presetCustomerId ?? props.initialProject?.customerId ?? '')
const title = ref(props.initialProject?.title ?? '')
const description = ref(props.initialProject?.description ?? '')
const workType = ref<ProjectWorkType | ''>(props.initialProject?.workType ?? '')
const useCustomerAddress = ref(false)
const siteStreet = ref(props.initialProject?.siteStreet ?? '')
const siteHouseNumber = ref(props.initialProject?.siteHouseNumber ?? '')
const siteHouseNumberAddition = ref(props.initialProject?.siteHouseNumberAddition ?? '')
const sitePostalCode = ref(props.initialProject?.sitePostalCode ?? '')
const siteCity = ref(props.initialProject?.siteCity ?? '')
const siteCountry = ref(props.initialProject?.siteCountry ?? 'NL')
const contactName = ref(props.initialProject?.contactName ?? '')
const contactEmail = ref(props.initialProject?.contactEmail ?? '')
const contactPhone = ref(props.initialProject?.contactPhone ?? '')
const desiredStartDate = ref(props.initialProject?.desiredStartDate ?? '')
const desiredCompletionDate = ref(props.initialProject?.desiredCompletionDate ?? '')
const internalNotes = ref(props.initialProject?.internalNotes ?? '')

const defaultSubmitLabel = computed(() =>
  props.mode === 'create' ? t('project.form.createSubmit') : t('project.form.saveSubmit'),
)

function buildPayload(): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    title: title.value,
    description: description.value || null,
    workType: workType.value || null,
    siteStreet: siteStreet.value || null,
    siteHouseNumber: siteHouseNumber.value || null,
    siteHouseNumberAddition: siteHouseNumberAddition.value || null,
    sitePostalCode: sitePostalCode.value || null,
    siteCity: siteCity.value || null,
    siteCountry: siteCountry.value,
    contactName: contactName.value || null,
    contactEmail: contactEmail.value || null,
    contactPhone: contactPhone.value || null,
    desiredStartDate: desiredStartDate.value || null,
    desiredCompletionDate: desiredCompletionDate.value || null,
    internalNotes: internalNotes.value || null,
  }

  if (props.mode === 'create') {
    payload.customerId = customerId.value
    payload.useCustomerAddress = useCustomerAddress.value
  }

  return payload
}

function handleSubmit(): void {
  emit('submit', buildPayload())
}

function handleCancel(): void {
  emit('cancel')
}
</script>

<template>
  <form class="space-y-6" @submit.prevent="handleSubmit">
    <div v-if="mode === 'create'" class="space-y-2">
      <label for="project-customer" class="block text-sm font-medium text-text">
        {{ t('project.fields.customer') }}
      </label>
      <select
        id="project-customer"
        v-model="customerId"
        class="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
        required
        :disabled="Boolean(presetCustomerId)"
      >
        <option value="" disabled>{{ t('project.form.selectCustomer') }}</option>
        <option v-for="customer in customers" :key="customer.id" :value="customer.id">
          {{ customer.displayName }}
        </option>
      </select>
    </div>

    <UiInput id="project-title" v-model="title" :label="t('project.fields.title')" required />

    <div>
      <label for="project-description" class="mb-1 block text-sm font-medium text-text">
        {{ t('project.fields.description') }}
      </label>
      <textarea
        id="project-description"
        v-model="description"
        rows="3"
        class="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
      />
    </div>

    <div>
      <label for="project-work-type" class="mb-1 block text-sm font-medium text-text">
        {{ t('project.fields.workType') }}
      </label>
      <select
        id="project-work-type"
        v-model="workType"
        class="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
      >
        <option value="">{{ t('project.form.noWorkType') }}</option>
        <option value="INTERIOR">{{ t('project.workType.interior') }}</option>
        <option value="EXTERIOR">{{ t('project.workType.exterior') }}</option>
        <option value="BOTH">{{ t('project.workType.both') }}</option>
      </select>
    </div>

    <fieldset v-if="mode === 'create'" class="space-y-2">
      <label class="inline-flex items-center gap-2 text-sm">
        <input v-model="useCustomerAddress" type="checkbox" class="rounded border-border" />
        {{ t('project.form.useCustomerAddress') }}
      </label>
    </fieldset>

    <fieldset v-if="!useCustomerAddress || mode === 'edit'" class="space-y-4">
      <legend class="text-sm font-medium text-text">{{ t('project.form.siteAddress') }}</legend>
      <div class="grid gap-4 sm:grid-cols-2">
        <UiInput id="site-street" v-model="siteStreet" :label="t('project.fields.siteStreet')" />
        <UiInput
          id="site-house-number"
          v-model="siteHouseNumber"
          :label="t('project.fields.siteHouseNumber')"
        />
        <UiInput
          id="site-house-number-addition"
          v-model="siteHouseNumberAddition"
          :label="t('project.fields.siteHouseNumberAddition')"
        />
        <UiInput
          id="site-postal-code"
          v-model="sitePostalCode"
          :label="t('project.fields.sitePostalCode')"
        />
        <UiInput id="site-city" v-model="siteCity" :label="t('project.fields.siteCity')" />
        <UiInput id="site-country" v-model="siteCountry" :label="t('project.fields.siteCountry')" />
      </div>
    </fieldset>

    <fieldset class="space-y-4">
      <legend class="text-sm font-medium text-text">{{ t('project.form.contact') }}</legend>
      <div class="grid gap-4 sm:grid-cols-2">
        <UiInput id="contact-name" v-model="contactName" :label="t('project.fields.contactName')" />
        <UiInput
          id="contact-email"
          v-model="contactEmail"
          type="email"
          :label="t('project.fields.contactEmail')"
        />
        <UiInput id="contact-phone" v-model="contactPhone" :label="t('project.fields.contactPhone')" />
      </div>
    </fieldset>

    <div class="grid gap-4 sm:grid-cols-2">
      <UiInput
        id="desired-start-date"
        v-model="desiredStartDate"
        type="date"
        :label="t('project.fields.desiredStartDate')"
      />
      <UiInput
        id="desired-completion-date"
        v-model="desiredCompletionDate"
        type="date"
        :label="t('project.fields.desiredCompletionDate')"
      />
    </div>

    <div>
      <label for="internal-notes" class="mb-1 block text-sm font-medium text-text">
        {{ t('project.fields.internalNotes') }}
      </label>
      <textarea
        id="internal-notes"
        v-model="internalNotes"
        rows="3"
        class="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
      />
    </div>

    <div class="flex flex-wrap gap-3">
      <UiButton type="submit" :loading="loading">
        {{ submitLabel ?? defaultSubmitLabel }}
      </UiButton>
      <UiButton type="button" variant="secondary" @click="handleCancel">
        {{ t('project.form.cancel') }}
      </UiButton>
    </div>
  </form>
</template>
