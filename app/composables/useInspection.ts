import {
  extractInspectionErrorMessage,
  isInspectionVersionConflict,
} from '~/composables/useInspections'
import type {
  CreateInspectionAreaInput,
  CreateInspectionSurfaceInput,
  CreateSurfaceDeductionInput,
  InspectionResponse,
  ReorderInput,
  UpdateInspectionAreaInput,
  UpdateInspectionInput,
  UpdateInspectionSurfaceInput,
  UpdateSurfaceDeductionInput,
} from '~/types/inspection'

export function useInspection(inspectionId: MaybeRef<string>) {
  const id = computed(() => unref(inspectionId))
  const requestFetch = useRequestFetch()

  const inspection = ref<InspectionResponse | null>(null)
  const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const error = ref<string | null>(null)
  const versionConflict = ref(false)
  const saving = ref(false)

  let fetchPromise: Promise<InspectionResponse | null> | null = null

  function applyInspection(response: InspectionResponse): InspectionResponse {
    inspection.value = response
    status.value = 'ready'
    versionConflict.value = false
    return response
  }

  function handleMutationError(mutationError: unknown): never {
    if (isInspectionVersionConflict(mutationError)) {
      versionConflict.value = true
    }
    throw mutationError
  }

  async function fetchInspection(): Promise<InspectionResponse | null> {
    if (!id.value) {
      return null
    }

    status.value = 'loading'
    error.value = null
    versionConflict.value = false

    try {
      const response = await requestFetch<InspectionResponse>(`/api/inspections/${id.value}`)
      return applyInspection(response)
    } catch (fetchError) {
      status.value = 'error'
      error.value = extractInspectionErrorMessage(fetchError)
      inspection.value = null
      throw fetchError
    }
  }

  async function ensureInspection(): Promise<InspectionResponse | null> {
    if (status.value === 'ready' && inspection.value) {
      return inspection.value
    }

    if (!fetchPromise) {
      fetchPromise = fetchInspection().finally(() => {
        fetchPromise = null
      })
    }

    return fetchPromise
  }

  async function mutate(
    url: string,
    method: 'POST' | 'PATCH' | 'DELETE',
    body?: Record<string, unknown>,
  ): Promise<InspectionResponse> {
    if (!inspection.value) {
      throw new Error('Inspection not loaded')
    }

    saving.value = true
    error.value = null

    try {
      const payload = {
        expectedVersion: inspection.value.version,
        ...body,
      }

      const response = await requestFetch<InspectionResponse>(url, {
        method,
        body: payload,
      })

      return applyInspection(response)
    } catch (mutationError) {
      handleMutationError(mutationError)
    } finally {
      saving.value = false
    }

    throw new Error('Unreachable')
  }

  async function updateInspection(input: UpdateInspectionInput): Promise<InspectionResponse> {
    return mutate(`/api/inspections/${id.value}`, 'PATCH', input as Record<string, unknown>)
  }

  async function markReady(): Promise<InspectionResponse> {
    return mutate(`/api/inspections/${id.value}/ready`, 'POST')
  }

  async function reopen(): Promise<InspectionResponse> {
    return mutate(`/api/inspections/${id.value}/reopen`, 'POST')
  }

  async function archiveInspection(): Promise<InspectionResponse> {
    return mutate(`/api/inspections/${id.value}/archive`, 'POST')
  }

  async function restoreInspection(): Promise<InspectionResponse> {
    return mutate(`/api/inspections/${id.value}/restore`, 'POST')
  }

  async function addArea(input: CreateInspectionAreaInput): Promise<InspectionResponse> {
    return mutate(`/api/inspections/${id.value}/areas`, 'POST', input as Record<string, unknown>)
  }

  async function updateArea(
    areaId: string,
    input: UpdateInspectionAreaInput,
  ): Promise<InspectionResponse> {
    return mutate(
      `/api/inspections/${id.value}/areas/${areaId}`,
      'PATCH',
      input as Record<string, unknown>,
    )
  }

  async function deleteArea(areaId: string): Promise<InspectionResponse> {
    return mutate(`/api/inspections/${id.value}/areas/${areaId}`, 'DELETE')
  }

  async function reorderAreas(input: ReorderInput): Promise<InspectionResponse> {
    return mutate(
      `/api/inspections/${id.value}/areas/reorder`,
      'POST',
      input as Record<string, unknown>,
    )
  }

  async function addSurface(
    areaId: string,
    input: CreateInspectionSurfaceInput,
  ): Promise<InspectionResponse> {
    return mutate(
      `/api/inspections/${id.value}/areas/${areaId}/surfaces`,
      'POST',
      input as Record<string, unknown>,
    )
  }

  async function updateSurface(
    areaId: string,
    surfaceId: string,
    input: UpdateInspectionSurfaceInput,
  ): Promise<InspectionResponse> {
    return mutate(
      `/api/inspections/${id.value}/areas/${areaId}/surfaces/${surfaceId}`,
      'PATCH',
      input as Record<string, unknown>,
    )
  }

  async function deleteSurface(areaId: string, surfaceId: string): Promise<InspectionResponse> {
    return mutate(
      `/api/inspections/${id.value}/areas/${areaId}/surfaces/${surfaceId}`,
      'DELETE',
    )
  }

  async function addDeduction(
    areaId: string,
    surfaceId: string,
    input: CreateSurfaceDeductionInput,
  ): Promise<InspectionResponse> {
    return mutate(
      `/api/inspections/${id.value}/areas/${areaId}/surfaces/${surfaceId}/deductions`,
      'POST',
      input as Record<string, unknown>,
    )
  }

  async function updateDeduction(
    areaId: string,
    surfaceId: string,
    deductionId: string,
    input: UpdateSurfaceDeductionInput,
  ): Promise<InspectionResponse> {
    return mutate(
      `/api/inspections/${id.value}/areas/${areaId}/surfaces/${surfaceId}/deductions/${deductionId}`,
      'PATCH',
      input as Record<string, unknown>,
    )
  }

  async function deleteDeduction(
    areaId: string,
    surfaceId: string,
    deductionId: string,
  ): Promise<InspectionResponse> {
    return mutate(
      `/api/inspections/${id.value}/areas/${areaId}/surfaces/${surfaceId}/deductions/${deductionId}`,
      'DELETE',
    )
  }

  watch(id, () => {
    inspection.value = null
    status.value = 'idle'
    error.value = null
    versionConflict.value = false
    void fetchInspection()
  })

  return {
    inspection,
    status,
    error,
    versionConflict,
    saving,
    fetchInspection,
    ensureInspection,
    updateInspection,
    markReady,
    reopen,
    archiveInspection,
    restoreInspection,
    addArea,
    updateArea,
    deleteArea,
    reorderAreas,
    addSurface,
    updateSurface,
    deleteSurface,
    addDeduction,
    updateDeduction,
    deleteDeduction,
  }
}
