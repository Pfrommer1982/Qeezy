<script setup lang="ts">
import type { CompanyResponse } from '~/types/company'

const props = withDefaults(
  defineProps<{
    mode: 'create' | 'edit'
    initialCompany?: CompanyResponse | null
    submitLabel?: string
  }>(),
  {
    initialCompany: null,
    submitLabel: undefined,
  },
)

const emit = defineEmits<{
  success: [company: CompanyResponse]
}>()

const { t } = useI18n()
const { createCompany, updateCompany } = useCurrentCompany()

const name = ref(props.initialCompany?.name ?? '')
const email = ref(props.initialCompany?.email ?? '')
const phone = ref(props.initialCompany?.phone ?? '')
const website = ref(props.initialCompany?.website ?? '')
const street = ref(props.initialCompany?.street ?? '')
const houseNumber = ref(props.initialCompany?.houseNumber ?? '')
const postalCode = ref(props.initialCompany?.postalCode ?? '')
const city = ref(props.initialCompany?.city ?? '')
const country = ref(props.initialCompany?.country ?? 'NL')
const vatNumber = ref(props.initialCompany?.vatNumber ?? '')
const chamberOfCommerceNumber = ref(props.initialCompany?.chamberOfCommerceNumber ?? '')

const loading = ref(false)
const error = ref<string | null>(null)
const success = ref(false)

const defaultSubmitLabel = computed(() =>
  props.mode === 'create' ? t('company.onboarding.submit') : t('company.settings.submit'),
)

async function handleSubmit(): Promise<void> {
  loading.value = true
  error.value = null
  success.value = false

  const payload = {
    name: name.value,
    email: email.value,
    phone: phone.value || null,
    website: website.value || null,
    street: street.value || null,
    houseNumber: houseNumber.value || null,
    postalCode: postalCode.value || null,
    city: city.value || null,
    country: country.value,
    vatNumber: vatNumber.value || null,
    chamberOfCommerceNumber: chamberOfCommerceNumber.value || null,
  }

  try {
    const company =
      props.mode === 'create'
        ? await createCompany(payload)
        : await updateCompany(payload)

    success.value = true
    emit('success', company)
  } catch (submitError) {
    const apiError = submitError as { data?: { error?: { message?: string } } }
    error.value = apiError.data?.error?.message ?? t('company.errors.generic')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="handleSubmit">
    <UiInput
      id="company-name"
      v-model="name"
      :label="t('company.fields.name')"
      type="text"
      autocomplete="organization"
      required
    />
    <UiInput
      id="company-email"
      v-model="email"
      :label="t('company.fields.email')"
      type="email"
      autocomplete="email"
      required
    />
    <UiInput
      id="company-phone"
      v-model="phone"
      :label="t('company.fields.phone')"
      type="tel"
      autocomplete="tel"
    />
    <UiInput
      id="company-website"
      v-model="website"
      :label="t('company.fields.website')"
      type="url"
      autocomplete="url"
    />

    <div class="grid gap-4 sm:grid-cols-[2fr_1fr]">
      <UiInput
        id="company-street"
        v-model="street"
        :label="t('company.fields.street')"
        type="text"
        autocomplete="street-address"
      />
      <UiInput
        id="company-house-number"
        v-model="houseNumber"
        :label="t('company.fields.houseNumber')"
        type="text"
      />
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <UiInput
        id="company-postal-code"
        v-model="postalCode"
        :label="t('company.fields.postalCode')"
        type="text"
        autocomplete="postal-code"
      />
      <UiInput
        id="company-city"
        v-model="city"
        :label="t('company.fields.city')"
        type="text"
        autocomplete="address-level2"
      />
    </div>

    <UiInput
      id="company-country"
      v-model="country"
      :label="t('company.fields.country')"
      type="text"
      autocomplete="country"
      required
    />

    <UiInput
      id="company-vat-number"
      v-model="vatNumber"
      :label="t('company.fields.vatNumber')"
      type="text"
    />
    <UiInput
      id="company-kvk"
      v-model="chamberOfCommerceNumber"
      :label="t('company.fields.chamberOfCommerceNumber')"
      type="text"
    />

    <p v-if="error" class="text-sm text-error" role="alert">
      {{ error }}
    </p>
    <p v-if="success" class="text-sm text-primary" role="status">
      {{ t('company.settings.success') }}
    </p>

    <UiButton type="submit" class="w-full sm:w-auto" :loading="loading">
      {{ submitLabel ?? defaultSubmitLabel }}
    </UiButton>
  </form>
</template>
