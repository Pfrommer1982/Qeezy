<script setup lang="ts">
import type { CustomerResponse, CustomerType } from '~/types/customer'

const props = withDefaults(
  defineProps<{
    mode: 'create' | 'edit'
    initialCustomer?: CustomerResponse | null
    submitLabel?: string
    loading?: boolean
  }>(),
  {
    initialCustomer: null,
    submitLabel: undefined,
    loading: false,
  },
)

const emit = defineEmits<{
  submit: [payload: Record<string, unknown>]
  cancel: []
}>()

const { t } = useI18n()

const type = ref<CustomerType>(props.initialCustomer?.type ?? 'PRIVATE')
const firstName = ref(props.initialCustomer?.firstName ?? '')
const lastName = ref(props.initialCustomer?.lastName ?? '')
const companyName = ref(props.initialCustomer?.companyName ?? '')
const email = ref(props.initialCustomer?.email ?? '')
const phone = ref(props.initialCustomer?.phone ?? '')
const secondaryPhone = ref(props.initialCustomer?.secondaryPhone ?? '')
const street = ref(props.initialCustomer?.street ?? '')
const houseNumber = ref(props.initialCustomer?.houseNumber ?? '')
const houseNumberAddition = ref(props.initialCustomer?.houseNumberAddition ?? '')
const postalCode = ref(props.initialCustomer?.postalCode ?? '')
const city = ref(props.initialCustomer?.city ?? '')
const country = ref(props.initialCustomer?.country ?? 'NL')
const notes = ref(props.initialCustomer?.notes ?? '')

const validationError = ref<string | null>(null)

const defaultSubmitLabel = computed(() =>
  props.mode === 'create' ? t('customer.form.createSubmit') : t('customer.form.saveSubmit'),
)

function buildPayload(): Record<string, unknown> {
  return {
    type: type.value,
    firstName: firstName.value || null,
    lastName: lastName.value || null,
    companyName: companyName.value || null,
    email: email.value || null,
    phone: phone.value || null,
    secondaryPhone: secondaryPhone.value || null,
    street: street.value || null,
    houseNumber: houseNumber.value || null,
    houseNumberAddition: houseNumberAddition.value || null,
    postalCode: postalCode.value || null,
    city: city.value || null,
    country: country.value,
    notes: notes.value || null,
  }
}

function handleSubmit(): void {
  validationError.value = null
  emit('submit', buildPayload())
}

function handleCancel(): void {
  emit('cancel')
}
</script>

<template>
  <form class="space-y-6" @submit.prevent="handleSubmit">
    <fieldset class="space-y-3">
      <legend class="text-sm font-medium text-text">{{ t('customer.form.typeLegend') }}</legend>
      <div class="flex flex-wrap gap-4">
        <label class="inline-flex items-center gap-2 text-sm">
          <input v-model="type" type="radio" value="PRIVATE" name="customer-type" />
          {{ t('customer.type.private') }}
        </label>
        <label class="inline-flex items-center gap-2 text-sm">
          <input v-model="type" type="radio" value="BUSINESS" name="customer-type" />
          {{ t('customer.type.business') }}
        </label>
      </div>
    </fieldset>

    <div v-if="type === 'PRIVATE'" class="grid gap-4 sm:grid-cols-2">
      <UiInput
        id="customer-first-name"
        v-model="firstName"
        :label="t('customer.fields.firstName')"
        type="text"
        autocomplete="given-name"
        required
      />
      <UiInput
        id="customer-last-name"
        v-model="lastName"
        :label="t('customer.fields.lastName')"
        type="text"
        autocomplete="family-name"
        required
      />
    </div>

    <UiInput
      v-else
      id="customer-company-name"
      v-model="companyName"
      :label="t('customer.fields.companyName')"
      type="text"
      autocomplete="organization"
      required
    />

    <div class="grid gap-4 sm:grid-cols-2">
      <UiInput
        id="customer-email"
        v-model="email"
        :label="t('customer.fields.email')"
        type="email"
        autocomplete="email"
      />
      <UiInput
        id="customer-phone"
        v-model="phone"
        :label="t('customer.fields.phone')"
        type="tel"
        autocomplete="tel"
      />
    </div>

    <UiInput
      id="customer-secondary-phone"
      v-model="secondaryPhone"
      :label="t('customer.fields.secondaryPhone')"
      type="tel"
      autocomplete="tel"
    />

    <div class="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
      <UiInput
        id="customer-street"
        v-model="street"
        :label="t('customer.fields.street')"
        type="text"
        autocomplete="street-address"
      />
      <UiInput
        id="customer-house-number"
        v-model="houseNumber"
        :label="t('customer.fields.houseNumber')"
        type="text"
      />
      <UiInput
        id="customer-house-number-addition"
        v-model="houseNumberAddition"
        :label="t('customer.fields.houseNumberAddition')"
        type="text"
      />
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <UiInput
        id="customer-postal-code"
        v-model="postalCode"
        :label="t('customer.fields.postalCode')"
        type="text"
        autocomplete="postal-code"
      />
      <UiInput
        id="customer-city"
        v-model="city"
        :label="t('customer.fields.city')"
        type="text"
        autocomplete="address-level2"
      />
    </div>

    <UiInput
      id="customer-country"
      v-model="country"
      :label="t('customer.fields.country')"
      type="text"
      autocomplete="country"
      required
    />

    <div>
      <label for="customer-notes" class="mb-1 block text-sm font-medium text-text">
        {{ t('customer.fields.notes') }}
      </label>
      <textarea
        id="customer-notes"
        v-model="notes"
        rows="4"
        class="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      />
    </div>

    <p v-if="validationError" class="text-sm text-error" role="alert">
      {{ validationError }}
    </p>

    <div class="flex flex-wrap gap-3">
      <UiButton type="submit" :loading="loading">
        {{ submitLabel ?? defaultSubmitLabel }}
      </UiButton>
      <UiButton type="button" variant="secondary" @click="handleCancel">
        {{ t('customer.form.cancel') }}
      </UiButton>
    </div>
  </form>
</template>
