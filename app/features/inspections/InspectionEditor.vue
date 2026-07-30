<script setup lang="ts">
import { extractInspectionErrorMessage } from '~/composables/useInspections'
import { isInspectionEditable } from '~/lib/inspection/inspection.status-transitions'
import { isAreaBasedMode } from '~/lib/inspection/inspection.calculations'
import type {
  CreateInspectionSurfaceInput,
  CreateSurfaceDeductionInput,
  DeductionType,
  InspectionAreaResponse,
  InspectionAreaType,
  InspectionResponse,
  MeasurementMode,
  SubstrateType,
  SurfaceCondition,
  SurfaceType,
  IntendedWork,
} from '~/types/inspection'

import type { InspectionEditorHandlers, InspectionAttachmentContext } from '~/features/inspections/inspection-editor.types'

const props = defineProps<{
  inspection: InspectionResponse
  saving: boolean
  versionConflict: boolean
  canUpdate: boolean
  canMarkReady: boolean
  canReopen: boolean
  canArchive: boolean
  canRestore: boolean
  handlers: InspectionEditorHandlers
  attachmentContext?: InspectionAttachmentContext
}>()

const emit = defineEmits<{
  refresh: []
}>()

const { t } = useI18n()

const formError = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const editingMetadata = ref(false)
const expandedAreas = ref<Set<string>>(new Set())
const showMarkReadyConfirm = ref(false)
const showReopenConfirm = ref(false)
const showArchiveConfirm = ref(false)
const deleteAreaId = ref<string | null>(null)
const deleteSurfaceTarget = ref<{ areaId: string; surfaceId: string } | null>(null)
const deleteDeductionTarget = ref<{
  areaId: string
  surfaceId: string
  deductionId: string
} | null>(null)

const metadataForm = reactive({
  title: '',
  inspectionDate: '',
  inspectorName: '',
  generalNotes: '',
  accessNotes: '',
  customerPresent: '' as '' | 'true' | 'false' | 'unknown',
})

const newAreaForm = reactive({
  name: '',
  areaType: 'ROOM' as InspectionAreaType,
  floorLevel: '',
  notes: '',
})
const showNewAreaForm = ref(false)

const areaForms = reactive<
  Record<string, { name: string; areaType: InspectionAreaType; floorLevel: string; notes: string }>
>({})

const newSurfaceForms = reactive<
  Record<
    string,
    {
      name: string
      surfaceType: SurfaceType
      substrateType: SubstrateType
      condition: SurfaceCondition
      measurementMode: MeasurementMode
      width: string
      height: string
      length: string
      count: string
      manualQuantity: string
      notes: string
      intendedWork: IntendedWork[]
    }
  >
>({})
const showNewSurfaceForm = ref<Record<string, boolean>>({})

const surfaceForms = reactive<
  Record<
    string,
    {
      name: string
      surfaceType: SurfaceType
      substrateType: SubstrateType
      condition: SurfaceCondition
      measurementMode: MeasurementMode
      width: string
      height: string
      length: string
      count: string
      manualQuantity: string
      notes: string
      intendedWork: IntendedWork[]
    }
  >
>({})

const newDeductionForms = reactive<
  Record<
    string,
    {
      label: string
      deductionType: DeductionType
      width: string
      height: string
      count: string
    }
  >
>({})
const showNewDeductionForm = ref<Record<string, boolean>>({})

const deductionForms = reactive<
  Record<
    string,
    {
      label: string
      deductionType: DeductionType
      width: string
      height: string
      count: string
    }
  >
>({})

const areaTypes: InspectionAreaType[] = [
  'ROOM',
  'HALL',
  'STAIRCASE',
  'EXTERIOR',
  'FACADE',
  'CEILING_ZONE',
  'OTHER',
]
const surfaceTypes: SurfaceType[] = [
  'WALL',
  'CEILING',
  'FLOOR',
  'DOOR',
  'WINDOW_FRAME',
  'WINDOW',
  'SKIRTING_BOARD',
  'RADIATOR',
  'STAIR',
  'FACADE',
  'WOODWORK',
  'OTHER',
]
const substrateTypes: SubstrateType[] = [
  'PLASTER',
  'PLASTERBOARD',
  'CONCRETE',
  'BRICK',
  'WOOD',
  'METAL',
  'PLASTIC',
  'EXISTING_PAINT',
  'WALLPAPER',
  'GLASS',
  'UNKNOWN',
  'OTHER',
]
const conditions: SurfaceCondition[] = [
  'GOOD',
  'FAIR',
  'POOR',
  'DAMAGED',
  'CONTAMINATED',
  'MOISTURE_SUSPECTED',
  'UNKNOWN',
]
const commonIntendedWork: IntendedWork[] = ['SAND', 'PRIME', 'APPLY_FINISH_COAT', 'CLEAN']
const measurementModes: MeasurementMode[] = [
  'RECTANGLE',
  'LINEAR',
  'COUNT',
  'MANUAL_AREA',
  'MANUAL_LENGTH',
  'MANUAL_COUNT',
]
const deductionTypes: DeductionType[] = ['DOOR', 'WINDOW', 'OPENING', 'CUSTOM']

const editable = computed(() =>
  props.canUpdate &&
  isInspectionEditable(
    props.inspection.status,
    props.inspection.archivedAt ? new Date(props.inspection.archivedAt) : null,
  ),
)

const readOnly = computed(() => !editable.value)

const summaryTotals = computed(() => {
  const areas = props.inspection.areas.length
  const surfaces = props.inspection.areas.reduce((sum, area) => sum + area.surfaces.length, 0)
  let m2 = 0
  let m = 0
  let pieces = 0

  for (const area of props.inspection.areas) {
    for (const surface of area.surfaces) {
      const value = Number.parseFloat(surface.netQuantity) || 0
      if (surface.unit === 'M2') m2 += value
      else if (surface.unit === 'M') m += value
      else if (surface.unit === 'PIECE') pieces += value
    }
  }

  return t('inspection.detail.summaryTotals', {
    areas,
    surfaces,
    m2: m2.toFixed(3).replace(/\.?0+$/, '') || '0',
    m: m.toFixed(3).replace(/\.?0+$/, '') || '0',
    pieces: String(Math.round(pieces)),
  })
})

watch(
  () => props.inspection,
  (value) => {
    syncMetadataForm(value)
    syncAreaForms(value.areas)
    syncSurfaceForms(value.areas)
    syncDeductionForms(value.areas)
    if (expandedAreas.value.size === 0 && value.areas.length > 0) {
      expandedAreas.value = new Set([value.areas[0]!.id])
    }
  },
  { immediate: true },
)

function syncMetadataForm(value: InspectionResponse): void {
  metadataForm.title = value.title
  metadataForm.inspectionDate = value.inspectionDate ?? ''
  metadataForm.inspectorName = value.inspectorName ?? ''
  metadataForm.generalNotes = value.generalNotes ?? ''
  metadataForm.accessNotes = value.accessNotes ?? ''
  if (value.customerPresent === true) {
    metadataForm.customerPresent = 'true'
  } else if (value.customerPresent === false) {
    metadataForm.customerPresent = 'false'
  } else {
    metadataForm.customerPresent = 'unknown'
  }
}

function syncAreaForms(areas: InspectionAreaResponse[]): void {
  for (const area of areas) {
    areaForms[area.id] = {
      name: area.name,
      areaType: area.areaType,
      floorLevel: area.floorLevel ?? '',
      notes: area.notes ?? '',
    }
  }
}

function defaultSurfaceForm() {
  return {
    name: '',
    surfaceType: 'WALL' as SurfaceType,
    substrateType: 'UNKNOWN' as SubstrateType,
    condition: 'UNKNOWN' as SurfaceCondition,
    measurementMode: 'RECTANGLE' as MeasurementMode,
    width: '',
    height: '',
    length: '',
    count: '1',
    manualQuantity: '',
    notes: '',
    intendedWork: [] as IntendedWork[],
  }
}

function toggleIntendedWork(
  form: { intendedWork: IntendedWork[] },
  work: IntendedWork,
  checked: boolean,
): void {
  if (checked) {
    if (!form.intendedWork.includes(work)) {
      form.intendedWork.push(work)
    }
    return
  }

  form.intendedWork = form.intendedWork.filter((item) => item !== work)
}

function syncSurfaceForms(areas: InspectionAreaResponse[]): void {
  for (const area of areas) {
    for (const surface of area.surfaces) {
      surfaceForms[surface.id] = {
        name: surface.name,
        surfaceType: surface.surfaceType,
        substrateType: surface.substrateType,
        condition: surface.condition,
        measurementMode: surface.measurementMode,
        width: surface.width ?? '',
        height: surface.height ?? '',
        length: surface.length ?? '',
        count: String(surface.count),
        manualQuantity: surface.manualQuantity ?? '',
        notes: surface.notes ?? '',
        intendedWork: [...surface.intendedWork],
      }
    }
  }
}

function syncDeductionForms(areas: InspectionAreaResponse[]): void {
  for (const area of areas) {
    for (const surface of area.surfaces) {
      for (const deduction of surface.deductions) {
        deductionForms[deduction.id] = {
          label: deduction.label,
          deductionType: deduction.deductionType,
          width: deduction.width,
          height: deduction.height,
          count: String(deduction.count),
        }
      }
    }
  }
}

function parseCustomerPresent(): boolean | null {
  if (metadataForm.customerPresent === 'true') return true
  if (metadataForm.customerPresent === 'false') return false
  return null
}

function clearMessages(): void {
  formError.value = null
  successMessage.value = null
}

async function runAction(action: () => Promise<void>, successKey: string): Promise<void> {
  if (props.saving) return
  clearMessages()
  try {
    await action()
    successMessage.value = t(successKey)
  } catch (error) {
    formError.value = extractInspectionErrorMessage(error, t('inspection.errors.generic'))
  }
}

function toggleArea(areaId: string): void {
  const next = new Set(expandedAreas.value)
  if (next.has(areaId)) {
    next.delete(areaId)
  } else {
    next.add(areaId)
  }
  expandedAreas.value = next
}

function buildSurfaceInput(form: typeof surfaceForms[string]): CreateInspectionSurfaceInput {
  const input: CreateInspectionSurfaceInput = {
    name: form.name.trim(),
    surfaceType: form.surfaceType,
    substrateType: form.substrateType,
    condition: form.condition,
    measurementMode: form.measurementMode,
    intendedWork: [...form.intendedWork],
    notes: form.notes.trim() || null,
  }

  if (form.measurementMode === 'RECTANGLE') {
    input.width = form.width.trim() || null
    input.height = form.height.trim() || null
    input.count = Number.parseInt(form.count, 10) || 1
  } else if (form.measurementMode === 'LINEAR') {
    input.length = form.length.trim() || null
    input.count = Number.parseInt(form.count, 10) || 1
  } else if (form.measurementMode === 'COUNT') {
    input.count = Number.parseInt(form.count, 10) || 1
  } else {
    input.manualQuantity = form.manualQuantity.trim() || null
  }

  return input
}

function buildDeductionInput(form: typeof deductionForms[string]): CreateSurfaceDeductionInput {
  return {
    label: form.label.trim(),
    deductionType: form.deductionType,
    width: form.width.trim(),
    height: form.height.trim(),
    count: Number.parseInt(form.count, 10) || 1,
  }
}

function showMeasurementFields(mode: MeasurementMode): {
  rectangle: boolean
  linear: boolean
  count: boolean
  manual: boolean
} {
  return {
    rectangle: mode === 'RECTANGLE',
    linear: mode === 'LINEAR',
    count: mode === 'RECTANGLE' || mode === 'LINEAR' || mode === 'COUNT',
    manual: mode.startsWith('MANUAL_'),
  }
}

function ensureNewSurfaceForm(areaId: string): void {
  if (!newSurfaceForms[areaId]) {
    newSurfaceForms[areaId] = defaultSurfaceForm()
  }
}

function ensureNewDeductionForm(surfaceId: string): void {
  if (!newDeductionForms[surfaceId]) {
    newDeductionForms[surfaceId] = {
      label: '',
      deductionType: 'DOOR',
      width: '',
      height: '',
      count: '1',
    }
  }
}

async function handleSaveMetadata(): Promise<void> {
  await runAction(
    () =>
      props.handlers.saveMetadata({
        title: metadataForm.title.trim(),
        inspectionDate: metadataForm.inspectionDate || null,
        inspectorName: metadataForm.inspectorName.trim() || null,
        generalNotes: metadataForm.generalNotes.trim() || null,
        accessNotes: metadataForm.accessNotes.trim() || null,
        customerPresent: parseCustomerPresent(),
      }),
    'inspection.detail.metadataSuccess',
  )
  editingMetadata.value = false
}

async function handleAddArea(): Promise<void> {
  await runAction(
    () =>
      props.handlers.addArea({
        name: newAreaForm.name.trim(),
        areaType: newAreaForm.areaType,
        floorLevel: newAreaForm.floorLevel.trim() || null,
        notes: newAreaForm.notes.trim() || null,
      }),
    'inspection.editor.areaSaved',
  )
  newAreaForm.name = ''
  newAreaForm.floorLevel = ''
  newAreaForm.notes = ''
  showNewAreaForm.value = false
}

async function handleUpdateArea(areaId: string): Promise<void> {
  const form = areaForms[areaId]
  if (!form) return
  await runAction(
    () =>
      props.handlers.updateArea(areaId, {
        name: form.name.trim(),
        areaType: form.areaType,
        floorLevel: form.floorLevel.trim() || null,
        notes: form.notes.trim() || null,
      }),
    'inspection.editor.areaSaved',
  )
}

async function handleDeleteArea(areaId: string): Promise<void> {
  await runAction(() => props.handlers.deleteArea(areaId), 'inspection.editor.areaDeleted')
  deleteAreaId.value = null
}

async function handleAddSurface(areaId: string): Promise<void> {
  const form = newSurfaceForms[areaId]
  if (!form) return
  await runAction(
    () => props.handlers.addSurface(areaId, buildSurfaceInput(form)),
    'inspection.editor.surfaceSaved',
  )
  newSurfaceForms[areaId] = defaultSurfaceForm()
  showNewSurfaceForm.value[areaId] = false
}

async function handleUpdateSurface(areaId: string, surfaceId: string): Promise<void> {
  const form = surfaceForms[surfaceId]
  if (!form) return
  await runAction(
    () => props.handlers.updateSurface(areaId, surfaceId, buildSurfaceInput(form)),
    'inspection.editor.surfaceSaved',
  )
}

async function handleDeleteSurface(areaId: string, surfaceId: string): Promise<void> {
  await runAction(
    () => props.handlers.deleteSurface(areaId, surfaceId),
    'inspection.editor.surfaceDeleted',
  )
  deleteSurfaceTarget.value = null
}

async function handleAddDeduction(areaId: string, surfaceId: string): Promise<void> {
  const form = newDeductionForms[surfaceId]
  if (!form) return
  await runAction(
    () => props.handlers.addDeduction(areaId, surfaceId, buildDeductionInput(form)),
    'inspection.editor.deductionSaved',
  )
  newDeductionForms[surfaceId] = {
    label: '',
    deductionType: 'DOOR',
    width: '',
    height: '',
    count: '1',
  }
  showNewDeductionForm.value[surfaceId] = false
}

async function handleUpdateDeduction(
  areaId: string,
  surfaceId: string,
  deductionId: string,
): Promise<void> {
  const form = deductionForms[deductionId]
  if (!form) return
  await runAction(
    () => props.handlers.updateDeduction(areaId, surfaceId, deductionId, buildDeductionInput(form)),
    'inspection.editor.deductionSaved',
  )
}

async function handleDeleteDeduction(
  areaId: string,
  surfaceId: string,
  deductionId: string,
): Promise<void> {
  await runAction(
    () => props.handlers.deleteDeduction(areaId, surfaceId, deductionId),
    'inspection.editor.deductionDeleted',
  )
  deleteDeductionTarget.value = null
}
</script>

<template>
  <div class="space-y-6">
    <UiCard v-if="versionConflict" bordered class="border-error/40 bg-error/5 p-4">
      <p class="text-sm text-error" role="alert">{{ t('inspection.detail.versionConflict') }}</p>
      <UiButton class="mt-3" variant="secondary" @click="emit('refresh')">
        {{ t('inspection.detail.refresh') }}
      </UiButton>
    </UiCard>

    <p v-if="readOnly && !inspection.archivedAt" class="text-sm text-text-muted" role="status">
      {{ t('inspection.detail.readOnlyNotice') }}
    </p>

    <p v-if="successMessage" class="text-sm text-primary" role="status">{{ successMessage }}</p>
    <p v-if="formError" class="text-sm text-error" role="alert">{{ formError }}</p>

    <UiCard bordered class="p-4 sm:p-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 class="text-lg font-semibold text-text">{{ t('inspection.detail.summary') }}</h2>
          <p class="mt-1 text-sm text-text-muted">{{ summaryTotals }}</p>
          <p class="mt-2 text-sm">
            <span class="text-text-muted">{{ t('inspection.list.columns.status') }}:</span>
            <span class="ml-1 font-medium text-text">
              {{ t(`inspection.status.${inspection.status}`) }}
            </span>
          </p>
        </div>

        <div class="flex flex-wrap gap-2">
          <UiButton
            v-if="editable && !editingMetadata"
            variant="secondary"
            @click="editingMetadata = true"
          >
            {{ t('inspection.detail.editMetadata') }}
          </UiButton>
          <UiButton
            v-if="canMarkReady && inspection.status !== 'READY' && !inspection.archivedAt"
            :loading="saving"
            @click="showMarkReadyConfirm = true"
          >
            {{ t('inspection.detail.markReady') }}
          </UiButton>
          <UiButton
            v-if="canReopen && inspection.status === 'READY' && !inspection.archivedAt"
            variant="secondary"
            :loading="saving"
            @click="showReopenConfirm = true"
          >
            {{ t('inspection.detail.reopen') }}
          </UiButton>
          <UiButton
            v-if="canArchive && !inspection.archivedAt"
            variant="secondary"
            @click="showArchiveConfirm = true"
          >
            {{ t('inspection.detail.archive') }}
          </UiButton>
          <UiButton
            v-if="canRestore && inspection.archivedAt"
            :loading="saving"
            @click="runAction(() => handlers.restore(), 'inspection.detail.restoreSuccess')"
          >
            {{ t('inspection.detail.restore') }}
          </UiButton>
        </div>
      </div>

      <UiCard v-if="showMarkReadyConfirm" bordered class="mt-4 border-primary/30 p-4">
        <p class="text-sm text-text">{{ t('inspection.detail.markReadyConfirm') }}</p>
        <div class="mt-4 flex flex-wrap gap-3">
          <UiButton
            :loading="saving"
            @click="
              runAction(async () => {
                await handlers.markReady()
                showMarkReadyConfirm = false
              }, 'inspection.detail.markReadySuccess')
            "
          >
            {{ t('inspection.detail.markReadyConfirmYes') }}
          </UiButton>
          <UiButton variant="secondary" @click="showMarkReadyConfirm = false">
            {{ t('inspection.editor.cancel') }}
          </UiButton>
        </div>
      </UiCard>

      <UiCard v-if="showReopenConfirm" bordered class="mt-4 border-primary/30 p-4">
        <p class="text-sm text-text">{{ t('inspection.detail.reopenConfirm') }}</p>
        <div class="mt-4 flex flex-wrap gap-3">
          <UiButton
            :loading="saving"
            @click="
              runAction(async () => {
                await handlers.reopen()
                showReopenConfirm = false
              }, 'inspection.detail.reopenSuccess')
            "
          >
            {{ t('inspection.detail.reopenConfirmYes') }}
          </UiButton>
          <UiButton variant="secondary" @click="showReopenConfirm = false">
            {{ t('inspection.editor.cancel') }}
          </UiButton>
        </div>
      </UiCard>

      <UiCard v-if="showArchiveConfirm" bordered class="mt-4 border-error/30 p-4">
        <p class="text-sm text-text">{{ t('inspection.detail.archiveConfirm') }}</p>
        <div class="mt-4 flex flex-wrap gap-3">
          <UiButton
            variant="secondary"
            :loading="saving"
            @click="
              runAction(async () => {
                await handlers.archive()
                showArchiveConfirm = false
              }, 'inspection.detail.archiveSuccess')
            "
          >
            {{ t('inspection.detail.archiveConfirmYes') }}
          </UiButton>
          <UiButton variant="secondary" @click="showArchiveConfirm = false">
            {{ t('inspection.editor.cancel') }}
          </UiButton>
        </div>
      </UiCard>

      <div v-if="editingMetadata" class="mt-6 grid gap-4 sm:grid-cols-2">
        <UiInput v-model="metadataForm.title" :label="t('inspection.fields.title')" />
        <UiInput
          v-model="metadataForm.inspectionDate"
          type="date"
          :label="t('inspection.fields.inspectionDate')"
        />
        <UiInput
          v-model="metadataForm.inspectorName"
          :label="t('inspection.fields.inspectorName')"
        />
        <div>
          <label for="inspection-customer-present" class="mb-1 block text-sm font-medium text-text">
            {{ t('inspection.fields.customerPresent') }}
          </label>
          <select
            id="inspection-customer-present"
            v-model="metadataForm.customerPresent"
            class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
          >
            <option value="unknown">{{ t('inspection.fields.customerPresentUnknown') }}</option>
            <option value="true">{{ t('inspection.fields.customerPresentYes') }}</option>
            <option value="false">{{ t('inspection.fields.customerPresentNo') }}</option>
          </select>
        </div>
        <div class="sm:col-span-2">
          <label for="inspection-general-notes" class="mb-1 block text-sm font-medium text-text">
            {{ t('inspection.fields.generalNotes') }}
          </label>
          <textarea
            id="inspection-general-notes"
            v-model="metadataForm.generalNotes"
            rows="3"
            class="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </div>
        <div class="sm:col-span-2">
          <label for="inspection-access-notes" class="mb-1 block text-sm font-medium text-text">
            {{ t('inspection.fields.accessNotes') }}
          </label>
          <textarea
            id="inspection-access-notes"
            v-model="metadataForm.accessNotes"
            rows="2"
            class="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </div>
        <div class="flex flex-wrap gap-3 sm:col-span-2">
          <UiButton :loading="saving" @click="handleSaveMetadata">
            {{ t('inspection.detail.saveMetadata') }}
          </UiButton>
          <UiButton variant="secondary" @click="editingMetadata = false">
            {{ t('inspection.editor.cancel') }}
          </UiButton>
        </div>
      </div>

      <div v-else class="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <p class="text-sm text-text-muted">{{ t('inspection.fields.title') }}</p>
          <p class="font-medium text-text">{{ inspection.title }}</p>
        </div>
        <div>
          <p class="text-sm text-text-muted">{{ t('inspection.fields.inspectionDate') }}</p>
          <p class="text-text">
            {{
              inspection.inspectionDate
                ? new Date(inspection.inspectionDate).toLocaleDateString('nl-NL')
                : '—'
            }}
          </p>
        </div>
        <div>
          <p class="text-sm text-text-muted">{{ t('inspection.fields.inspectorName') }}</p>
          <p class="text-text">{{ inspection.inspectorName ?? '—' }}</p>
        </div>
        <div>
          <p class="text-sm text-text-muted">{{ t('inspection.fields.customerPresent') }}</p>
          <p class="text-text">
            {{
              inspection.customerPresent === true
                ? t('inspection.fields.customerPresentYes')
                : inspection.customerPresent === false
                  ? t('inspection.fields.customerPresentNo')
                  : t('inspection.fields.customerPresentUnknown')
            }}
          </p>
        </div>
        <div class="sm:col-span-2">
          <p class="text-sm text-text-muted">{{ t('inspection.fields.generalNotes') }}</p>
          <p class="whitespace-pre-wrap text-text">{{ inspection.generalNotes ?? '—' }}</p>
        </div>
        <div class="sm:col-span-2">
          <p class="text-sm text-text-muted">{{ t('inspection.fields.accessNotes') }}</p>
          <p class="whitespace-pre-wrap text-text">{{ inspection.accessNotes ?? '—' }}</p>
        </div>
      </div>
    </UiCard>

    <UiCard v-if="attachmentContext" bordered class="p-4 sm:p-6">
      <InspectionAttachmentsPanel
        :attachments="attachmentContext.forOwner({})"
        :uploading="attachmentContext.uploading"
        :editable="editable"
        :can-create="attachmentContext.canCreate"
        :can-update="attachmentContext.canUpdate"
        :can-archive="attachmentContext.canArchive"
        :can-restore="attachmentContext.canRestore"
        :show-archived="false"
        :owner-label="t('inspection.attachments.inspectionTitle')"
        @upload="(file) => attachmentContext!.upload(file, {})"
        @update-caption="(id, caption) => attachmentContext!.updateCaption(id, caption)"
        @archive="(id) => attachmentContext!.archive(id)"
        @restore="(id) => attachmentContext!.restore(id)"
        @preview="(attachment) => attachmentContext!.preview(attachment)"
      />
    </UiCard>

    <UiCard bordered class="p-4 sm:p-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 class="text-lg font-semibold text-text">{{ t('inspection.areas') }}</h2>
        <UiButton
          v-if="editable"
          variant="secondary"
          @click="showNewAreaForm = !showNewAreaForm"
        >
          {{ t('inspection.editor.addArea') }}
        </UiButton>
      </div>

      <UiCard v-if="showNewAreaForm && editable" bordered class="mt-4 p-4">
        <div class="grid gap-4 sm:grid-cols-2">
          <UiInput v-model="newAreaForm.name" :label="t('inspection.fields.areaName')" />
          <div>
            <label for="area-type" class="mb-1 block text-sm font-medium text-text">
              {{ t('inspection.fields.areaType') }}
            </label>
            <select
              id="area-type"
              v-model="newAreaForm.areaType"
              class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
            >
              <option v-for="type in areaTypes" :key="type" :value="type">
                {{ t(`inspection.areaType.${type}`) }}
              </option>
            </select>
          </div>
          <UiInput v-model="newAreaForm.floorLevel" :label="t('inspection.fields.floorLevel')" />
          <div class="sm:col-span-2">
            <label class="mb-1 block text-sm font-medium text-text">
              {{ t('inspection.fields.areaNotes') }}
            </label>
            <textarea
              v-model="newAreaForm.notes"
              rows="2"
              class="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
        </div>
        <UiButton class="mt-4" :loading="saving" @click="handleAddArea">
          {{ t('inspection.editor.saveArea') }}
        </UiButton>
      </UiCard>

      <p v-if="inspection.areas.length === 0" class="mt-4 text-sm text-text-muted">
        {{ t('inspection.editor.noAreas') }}
      </p>

      <div v-else class="mt-4 space-y-4">
        <UiCard
          v-for="area in inspection.areas"
          :key="area.id"
          bordered
          class="overflow-hidden"
        >
          <button
            type="button"
            class="flex w-full items-center justify-between gap-3 p-4 text-left"
            :aria-expanded="expandedAreas.has(area.id)"
            @click="toggleArea(area.id)"
          >
            <div>
              <p class="font-medium text-text">{{ area.name }}</p>
              <p class="text-sm text-text-muted">
                {{ t(`inspection.areaType.${area.areaType}`) }}
                <span v-if="area.floorLevel"> · {{ area.floorLevel }}</span>
                · {{ area.surfaces.length }} {{ t('inspection.surfaces').toLowerCase() }}
              </p>
            </div>
            <span class="text-sm text-primary">
              {{
                expandedAreas.has(area.id)
                  ? t('inspection.editor.collapseArea')
                  : t('inspection.editor.expandArea')
              }}
            </span>
          </button>

          <div v-if="expandedAreas.has(area.id)" class="border-t border-border p-4">
            <div v-if="editable && areaForms[area.id]" class="grid gap-4 sm:grid-cols-2">
              <UiInput
                v-model="areaForms[area.id]!.name"
                :label="t('inspection.fields.areaName')"
              />
              <div>
                <label
                  :for="`area-type-${area.id}`"
                  class="mb-1 block text-sm font-medium text-text"
                >
                  {{ t('inspection.fields.areaType') }}
                </label>
                <select
                  :id="`area-type-${area.id}`"
                  v-model="areaForms[area.id]!.areaType"
                  class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                >
                  <option v-for="type in areaTypes" :key="type" :value="type">
                    {{ t(`inspection.areaType.${type}`) }}
                  </option>
                </select>
              </div>
              <UiInput
                v-model="areaForms[area.id]!.floorLevel"
                :label="t('inspection.fields.floorLevel')"
              />
              <div class="sm:col-span-2">
                <label class="mb-1 block text-sm font-medium text-text">
                  {{ t('inspection.fields.areaNotes') }}
                </label>
                <textarea
                  v-model="areaForms[area.id]!.notes"
                  rows="2"
                  class="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div class="flex flex-wrap gap-3 sm:col-span-2">
                <UiButton :loading="saving" @click="handleUpdateArea(area.id)">
                  {{ t('inspection.editor.saveArea') }}
                </UiButton>
                <UiButton variant="secondary" @click="deleteAreaId = area.id">
                  {{ t('inspection.editor.deleteArea') }}
                </UiButton>
              </div>
            </div>

            <UiCard
              v-if="deleteAreaId === area.id"
              bordered
              class="mt-4 border-error/30 p-4"
            >
              <p class="text-sm text-text">{{ t('inspection.editor.deleteAreaConfirm') }}</p>
              <div class="mt-4 flex flex-wrap gap-3">
                <UiButton variant="danger" :loading="saving" @click="handleDeleteArea(area.id)">
                  {{ t('inspection.editor.deleteAreaConfirmYes') }}
                </UiButton>
                <UiButton variant="secondary" @click="deleteAreaId = null">
                  {{ t('inspection.editor.cancel') }}
                </UiButton>
              </div>
            </UiCard>

            <div v-if="attachmentContext" class="mt-6">
              <InspectionAttachmentsPanel
                :attachments="attachmentContext.forOwner({ inspectionAreaId: area.id })"
                :uploading="attachmentContext.uploading"
                :editable="editable"
                :can-create="attachmentContext.canCreate"
                :can-update="attachmentContext.canUpdate"
                :can-archive="attachmentContext.canArchive"
                :can-restore="attachmentContext.canRestore"
                :show-archived="false"
                :owner-label="t('inspection.attachments.areaTitle')"
                :inspection-area-id="area.id"
                @upload="(file) => attachmentContext!.upload(file, { inspectionAreaId: area.id })"
                @update-caption="(id, caption) => attachmentContext!.updateCaption(id, caption)"
                @archive="(id) => attachmentContext!.archive(id)"
                @restore="(id) => attachmentContext!.restore(id)"
                @preview="(attachment) => attachmentContext!.preview(attachment)"
              />
            </div>

            <div class="mt-6">
              <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 class="font-medium text-text">{{ t('inspection.surfaces') }}</h3>
                <UiButton
                  v-if="editable"
                  variant="secondary"
                  size="sm"
                  @click="
                    () => {
                      ensureNewSurfaceForm(area.id)
                      showNewSurfaceForm[area.id] = !showNewSurfaceForm[area.id]
                    }
                  "
                >
                  {{ t('inspection.editor.addSurface') }}
                </UiButton>
              </div>

              <UiCard
                v-if="showNewSurfaceForm[area.id] && editable && newSurfaceForms[area.id]"
                bordered
                class="mt-4 p-4"
              >
                <div class="grid gap-4 sm:grid-cols-2">
                  <UiInput
                    v-model="newSurfaceForms[area.id]!.name"
                    :label="t('inspection.fields.surfaceName')"
                  />
                  <div>
                    <label for="surface-type" class="mb-1 block text-sm font-medium text-text">
                      {{ t('inspection.fields.surfaceType') }}
                    </label>
                    <select
                      id="surface-type"
                      v-model="newSurfaceForms[area.id]!.surfaceType"
                      class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                    >
                      <option v-for="type in surfaceTypes" :key="type" :value="type">
                        {{ t(`inspection.surfaceType.${type}`) }}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label for="substrate-type" class="mb-1 block text-sm font-medium text-text">
                      {{ t('inspection.fields.substrateType') }}
                    </label>
                    <select
                      id="substrate-type"
                      v-model="newSurfaceForms[area.id]!.substrateType"
                      class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                    >
                      <option v-for="type in substrateTypes" :key="type" :value="type">
                        {{ t(`inspection.substrateType.${type}`) }}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label for="surface-condition" class="mb-1 block text-sm font-medium text-text">
                      {{ t('inspection.fields.condition') }}
                    </label>
                    <select
                      id="surface-condition"
                      v-model="newSurfaceForms[area.id]!.condition"
                      class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                    >
                      <option v-for="type in conditions" :key="type" :value="type">
                        {{ t(`inspection.condition.${type}`) }}
                      </option>
                    </select>
                  </div>
                  <div class="sm:col-span-2">
                    <p class="mb-2 text-sm font-medium text-text">
                      {{ t('inspection.fields.intendedWork') }}
                    </p>
                    <div class="flex flex-wrap gap-4">
                      <label
                        v-for="work in commonIntendedWork"
                        :key="work"
                        class="inline-flex items-center gap-2 text-sm text-text"
                      >
                        <input
                          type="checkbox"
                          class="h-4 w-4 rounded border-border"
                          :checked="newSurfaceForms[area.id]!.intendedWork.includes(work)"
                          @change="
                            toggleIntendedWork(
                              newSurfaceForms[area.id]!,
                              work,
                              ($event.target as HTMLInputElement).checked,
                            )
                          "
                        />
                        {{ t(`inspection.intendedWork.${work}`) }}
                      </label>
                    </div>
                  </div>
                  <div class="sm:col-span-2">
                    <label class="mb-1 block text-sm font-medium text-text">
                      {{ t('inspection.fields.measurementMode') }}
                    </label>
                    <select
                      v-model="newSurfaceForms[area.id]!.measurementMode"
                      class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                    >
                      <option v-for="mode in measurementModes" :key="mode" :value="mode">
                        {{ t(`inspection.measurementMode.${mode}`) }}
                      </option>
                    </select>
                  </div>
                  <UiInput
                    v-if="showMeasurementFields(newSurfaceForms[area.id]!.measurementMode).rectangle"
                    v-model="newSurfaceForms[area.id]!.width"
                    :label="t('inspection.fields.width')"
                  />
                  <UiInput
                    v-if="showMeasurementFields(newSurfaceForms[area.id]!.measurementMode).rectangle"
                    v-model="newSurfaceForms[area.id]!.height"
                    :label="t('inspection.fields.height')"
                  />
                  <UiInput
                    v-if="showMeasurementFields(newSurfaceForms[area.id]!.measurementMode).linear"
                    v-model="newSurfaceForms[area.id]!.length"
                    :label="t('inspection.fields.length')"
                  />
                  <UiInput
                    v-if="showMeasurementFields(newSurfaceForms[area.id]!.measurementMode).count"
                    v-model="newSurfaceForms[area.id]!.count"
                    :label="t('inspection.fields.count')"
                  />
                  <UiInput
                    v-if="showMeasurementFields(newSurfaceForms[area.id]!.measurementMode).manual"
                    v-model="newSurfaceForms[area.id]!.manualQuantity"
                    :label="t('inspection.fields.manualQuantity')"
                  />
                </div>
                <UiButton class="mt-4" :loading="saving" @click="handleAddSurface(area.id)">
                  {{ t('inspection.editor.saveSurface') }}
                </UiButton>
              </UiCard>

              <p v-if="area.surfaces.length === 0" class="mt-4 text-sm text-text-muted">
                {{ t('inspection.editor.noSurfaces') }}
              </p>

              <div v-else class="mt-4 space-y-4">
                <UiCard
                  v-for="surface in area.surfaces"
                  :key="surface.id"
                  bordered
                  class="p-4"
                >
                  <div v-if="editable && surfaceForms[surface.id]" class="grid gap-4 sm:grid-cols-2">
                    <UiInput
                      v-model="surfaceForms[surface.id]!.name"
                      :label="t('inspection.fields.surfaceName')"
                    />
                    <div>
                      <label class="mb-1 block text-sm font-medium text-text">
                        {{ t('inspection.fields.surfaceType') }}
                      </label>
                      <select
                        v-model="surfaceForms[surface.id]!.surfaceType"
                        class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                      >
                        <option v-for="type in surfaceTypes" :key="type" :value="type">
                          {{ t(`inspection.surfaceType.${type}`) }}
                        </option>
                      </select>
                    </div>
                    <div>
                      <label class="mb-1 block text-sm font-medium text-text">
                        {{ t('inspection.fields.substrateType') }}
                      </label>
                      <select
                        v-model="surfaceForms[surface.id]!.substrateType"
                        class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                      >
                        <option v-for="type in substrateTypes" :key="type" :value="type">
                          {{ t(`inspection.substrateType.${type}`) }}
                        </option>
                      </select>
                    </div>
                    <div>
                      <label class="mb-1 block text-sm font-medium text-text">
                        {{ t('inspection.fields.condition') }}
                      </label>
                      <select
                        v-model="surfaceForms[surface.id]!.condition"
                        class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                      >
                        <option v-for="type in conditions" :key="type" :value="type">
                          {{ t(`inspection.condition.${type}`) }}
                        </option>
                      </select>
                    </div>
                    <div class="sm:col-span-2">
                      <p class="mb-2 text-sm font-medium text-text">
                        {{ t('inspection.fields.intendedWork') }}
                      </p>
                      <div class="flex flex-wrap gap-4">
                        <label
                          v-for="work in commonIntendedWork"
                          :key="work"
                          class="inline-flex items-center gap-2 text-sm text-text"
                        >
                          <input
                            type="checkbox"
                            class="h-4 w-4 rounded border-border"
                            :checked="surfaceForms[surface.id]!.intendedWork.includes(work)"
                            @change="
                              toggleIntendedWork(
                                surfaceForms[surface.id]!,
                                work,
                                ($event.target as HTMLInputElement).checked,
                              )
                            "
                          />
                          {{ t(`inspection.intendedWork.${work}`) }}
                        </label>
                      </div>
                    </div>
                    <div class="sm:col-span-2">
                      <label class="mb-1 block text-sm font-medium text-text">
                        {{ t('inspection.fields.measurementMode') }}
                      </label>
                      <select
                        v-model="surfaceForms[surface.id]!.measurementMode"
                        class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                      >
                        <option v-for="mode in measurementModes" :key="mode" :value="mode">
                          {{ t(`inspection.measurementMode.${mode}`) }}
                        </option>
                      </select>
                    </div>
                    <UiInput
                      v-if="showMeasurementFields(surfaceForms[surface.id]!.measurementMode).rectangle"
                      v-model="surfaceForms[surface.id]!.width"
                      :label="t('inspection.fields.width')"
                    />
                    <UiInput
                      v-if="showMeasurementFields(surfaceForms[surface.id]!.measurementMode).rectangle"
                      v-model="surfaceForms[surface.id]!.height"
                      :label="t('inspection.fields.height')"
                    />
                    <UiInput
                      v-if="showMeasurementFields(surfaceForms[surface.id]!.measurementMode).linear"
                      v-model="surfaceForms[surface.id]!.length"
                      :label="t('inspection.fields.length')"
                    />
                    <UiInput
                      v-if="showMeasurementFields(surfaceForms[surface.id]!.measurementMode).count"
                      v-model="surfaceForms[surface.id]!.count"
                      :label="t('inspection.fields.count')"
                    />
                    <UiInput
                      v-if="showMeasurementFields(surfaceForms[surface.id]!.measurementMode).manual"
                      v-model="surfaceForms[surface.id]!.manualQuantity"
                      :label="t('inspection.fields.manualQuantity')"
                    />
                    <div class="sm:col-span-2 rounded-md bg-surface-muted/50 p-3 text-sm">
                      <span class="text-text-muted">{{ t('inspection.fields.grossQuantity') }}:</span>
                      {{ surface.grossQuantity }} {{ t(`inspection.unit.${surface.unit}`) }}
                      ·
                      <span class="text-text-muted">{{ t('inspection.fields.netQuantity') }}:</span>
                      {{ surface.netQuantity }} {{ t(`inspection.unit.${surface.unit}`) }}
                    </div>
                    <div class="flex flex-wrap gap-3 sm:col-span-2">
                      <UiButton
                        :loading="saving"
                        @click="handleUpdateSurface(area.id, surface.id)"
                      >
                        {{ t('inspection.editor.saveSurface') }}
                      </UiButton>
                      <UiButton
                        variant="secondary"
                        @click="deleteSurfaceTarget = { areaId: area.id, surfaceId: surface.id }"
                      >
                        {{ t('inspection.editor.deleteSurface') }}
                      </UiButton>
                    </div>
                  </div>

                  <div v-else class="text-sm">
                    <p class="font-medium text-text">{{ surface.name }}</p>
                    <p class="text-text-muted">
                      {{ t(`inspection.surfaceType.${surface.surfaceType}`) }} ·
                      {{ surface.netQuantity }} {{ t(`inspection.unit.${surface.unit}`) }}
                    </p>
                  </div>

                  <UiCard
                    v-if="
                      deleteSurfaceTarget?.areaId === area.id &&
                      deleteSurfaceTarget?.surfaceId === surface.id
                    "
                    bordered
                    class="mt-4 border-error/30 p-4"
                  >
                    <p class="text-sm text-text">{{ t('inspection.editor.deleteSurfaceConfirm') }}</p>
                    <div class="mt-4 flex flex-wrap gap-3">
                      <UiButton
                        variant="danger"
                        :loading="saving"
                        @click="handleDeleteSurface(area.id, surface.id)"
                      >
                        {{ t('inspection.editor.deleteSurfaceConfirmYes') }}
                      </UiButton>
                      <UiButton variant="secondary" @click="deleteSurfaceTarget = null">
                        {{ t('inspection.editor.cancel') }}
                      </UiButton>
                    </div>
                  </UiCard>

                  <div
                    v-if="isAreaBasedMode(surface.measurementMode)"
                    class="mt-4 border-t border-border pt-4"
                  >
                    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <h4 class="text-sm font-medium text-text">{{ t('inspection.deductions') }}</h4>
                      <UiButton
                        v-if="editable"
                        variant="secondary"
                        size="sm"
                        @click="
                          () => {
                            ensureNewDeductionForm(surface.id)
                            showNewDeductionForm[surface.id] = !showNewDeductionForm[surface.id]
                          }
                        "
                      >
                        {{ t('inspection.editor.addDeduction') }}
                      </UiButton>
                    </div>

                    <UiCard
                      v-if="showNewDeductionForm[surface.id] && editable && newDeductionForms[surface.id]"
                      bordered
                      class="mt-4 p-4"
                    >
                      <div class="grid gap-4 sm:grid-cols-2">
                        <UiInput
                          v-model="newDeductionForms[surface.id]!.label"
                          :label="t('inspection.fields.deductionLabel')"
                        />
                        <div>
                          <label for="deduction-type" class="mb-1 block text-sm font-medium text-text">
                            {{ t('inspection.fields.deductionType') }}
                          </label>
                          <select
                            id="deduction-type"
                            v-model="newDeductionForms[surface.id]!.deductionType"
                            class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                          >
                            <option v-for="type in deductionTypes" :key="type" :value="type">
                              {{ t(`inspection.deductionType.${type}`) }}
                            </option>
                          </select>
                        </div>
                        <UiInput
                          v-model="newDeductionForms[surface.id]!.width"
                          :label="t('inspection.fields.width')"
                        />
                        <UiInput
                          v-model="newDeductionForms[surface.id]!.height"
                          :label="t('inspection.fields.height')"
                        />
                        <UiInput
                          v-model="newDeductionForms[surface.id]!.count"
                          :label="t('inspection.fields.count')"
                        />
                      </div>
                      <UiButton
                        class="mt-4"
                        :loading="saving"
                        @click="handleAddDeduction(area.id, surface.id)"
                      >
                        {{ t('inspection.editor.saveDeduction') }}
                      </UiButton>
                    </UiCard>

                    <p v-if="surface.deductions.length === 0" class="mt-3 text-sm text-text-muted">
                      {{ t('inspection.editor.noDeductions') }}
                    </p>

                    <ul v-else class="mt-3 space-y-3">
                      <li
                        v-for="deduction in surface.deductions"
                        :key="deduction.id"
                        class="rounded-lg border border-border p-3"
                      >
                        <div
                          v-if="editable && deductionForms[deduction.id]"
                          class="grid gap-3 sm:grid-cols-2"
                        >
                          <UiInput
                            v-model="deductionForms[deduction.id]!.label"
                            :label="t('inspection.fields.deductionLabel')"
                          />
                          <div>
                            <label class="mb-1 block text-sm font-medium text-text">
                              {{ t('inspection.fields.deductionType') }}
                            </label>
                            <select
                              v-model="deductionForms[deduction.id]!.deductionType"
                              class="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                            >
                              <option v-for="type in deductionTypes" :key="type" :value="type">
                                {{ t(`inspection.deductionType.${type}`) }}
                              </option>
                            </select>
                          </div>
                          <UiInput
                            v-model="deductionForms[deduction.id]!.width"
                            :label="t('inspection.fields.width')"
                          />
                          <UiInput
                            v-model="deductionForms[deduction.id]!.height"
                            :label="t('inspection.fields.height')"
                          />
                          <UiInput
                            v-model="deductionForms[deduction.id]!.count"
                            :label="t('inspection.fields.count')"
                          />
                          <div class="flex flex-wrap gap-3 sm:col-span-2">
                            <UiButton
                              size="sm"
                              :loading="saving"
                              @click="handleUpdateDeduction(area.id, surface.id, deduction.id)"
                            >
                              {{ t('inspection.editor.saveDeduction') }}
                            </UiButton>
                            <UiButton
                              variant="secondary"
                              size="sm"
                              @click="
                                deleteDeductionTarget = {
                                  areaId: area.id,
                                  surfaceId: surface.id,
                                  deductionId: deduction.id,
                                }
                              "
                            >
                              {{ t('inspection.editor.deleteDeduction') }}
                            </UiButton>
                          </div>
                        </div>
                        <div v-else class="text-sm">
                          <p class="font-medium text-text">{{ deduction.label }}</p>
                          <p class="text-text-muted">
                            {{ deduction.quantity }} m² · {{ t(`inspection.deductionType.${deduction.deductionType}`) }}
                          </p>
                        </div>

                        <UiCard
                          v-if="
                            deleteDeductionTarget?.deductionId === deduction.id &&
                            deleteDeductionTarget.surfaceId === surface.id
                          "
                          bordered
                          class="mt-3 border-error/30 p-3"
                        >
                          <p class="text-sm text-text">
                            {{ t('inspection.editor.deleteDeductionConfirm') }}
                          </p>
                          <div class="mt-3 flex flex-wrap gap-3">
                            <UiButton
                              variant="danger"
                              size="sm"
                              :loading="saving"
                              @click="handleDeleteDeduction(area.id, surface.id, deduction.id)"
                            >
                              {{ t('inspection.editor.deleteDeductionConfirmYes') }}
                            </UiButton>
                            <UiButton variant="secondary" size="sm" @click="deleteDeductionTarget = null">
                              {{ t('inspection.editor.cancel') }}
                            </UiButton>
                          </div>
                        </UiCard>
                      </li>
                    </ul>
                  </div>

                  <div v-if="attachmentContext" class="mt-4 border-t border-border pt-4">
                    <InspectionAttachmentsPanel
                      :attachments="
                        attachmentContext.forOwner({
                          inspectionAreaId: area.id,
                          inspectionSurfaceId: surface.id,
                        })
                      "
                      :uploading="attachmentContext.uploading"
                      :editable="editable"
                      :can-create="attachmentContext.canCreate"
                      :can-update="attachmentContext.canUpdate"
                      :can-archive="attachmentContext.canArchive"
                      :can-restore="attachmentContext.canRestore"
                      :show-archived="false"
                      :owner-label="t('inspection.attachments.surfaceTitle')"
                      :inspection-area-id="area.id"
                      :inspection-surface-id="surface.id"
                      @upload="
                        (file) =>
                          attachmentContext!.upload(file, {
                            inspectionAreaId: area.id,
                            inspectionSurfaceId: surface.id,
                          })
                      "
                      @update-caption="(id, caption) => attachmentContext!.updateCaption(id, caption)"
                      @archive="(id) => attachmentContext!.archive(id)"
                      @restore="(id) => attachmentContext!.restore(id)"
                      @preview="(attachment) => attachmentContext!.preview(attachment)"
                    />
                  </div>
                </UiCard>
              </div>
            </div>
          </div>
        </UiCard>
      </div>
    </UiCard>
  </div>
</template>
