import type {
  CreateInspectionInput,
  InspectionListResponse,
  InspectionResponse,
  InspectionSort,
  InspectionStatus,
} from '~/types/inspection'

export type InspectionArchivedFilter = 'active' | 'archived' | 'all'

export interface InspectionListFilters {
  search: string
  status: InspectionStatus | ''
  archived: InspectionArchivedFilter
  page: number
  pageSize: number
  sort: InspectionSort
}

const DEFAULT_FILTERS: InspectionListFilters = {
  search: '',
  status: '',
  archived: 'active',
  page: 1,
  pageSize: 20,
  sort: 'newest',
}

export function useInspections(projectId: MaybeRef<string>) {
  const id = computed(() => unref(projectId))
  const route = useRoute()
  const router = useRouter()
  const requestFetch = useRequestFetch()

  const list = useState<InspectionListResponse | null>(`inspections-list-${id.value}`, () => null)
  const status = useState<'idle' | 'loading' | 'ready' | 'error'>(
    `inspections-status-${id.value}`,
    () => 'idle',
  )
  const error = useState<string | null>(`inspections-error-${id.value}`, () => null)

  let searchDebounce: ReturnType<typeof setTimeout> | null = null

  const filters = computed<InspectionListFilters>(() => ({
    search: typeof route.query.search === 'string' ? route.query.search : DEFAULT_FILTERS.search,
    status: parseStatus(route.query.status) ?? DEFAULT_FILTERS.status,
    archived: parseArchivedFilter(route.query.archived) ?? DEFAULT_FILTERS.archived,
    page: parsePage(route.query.page),
    pageSize: parsePageSize(route.query.pageSize),
    sort: parseSort(route.query.sort),
  }))

  const listEndpoint = computed(() => `/api/projects/${id.value}/inspections`)

  function buildQuery(current: InspectionListFilters): Record<string, string> {
    const query: Record<string, string> = {
      page: String(current.page),
      pageSize: String(current.pageSize),
      sort: current.sort,
    }

    if (current.search.trim()) {
      query.search = current.search.trim()
    }
    if (current.status) {
      query.status = current.status
    }
    if (current.archived !== 'active') {
      query.archived = current.archived
    }

    return query
  }

  async function fetchInspections(
    nextFilters = filters.value,
  ): Promise<InspectionListResponse | null> {
    if (!id.value) {
      return null
    }

    status.value = 'loading'
    error.value = null

    try {
      const response = await requestFetch<InspectionListResponse>(listEndpoint.value, {
        query: buildQuery(nextFilters),
      })
      list.value = response
      status.value = 'ready'
      return response
    } catch (fetchError) {
      status.value = 'error'
      error.value = extractInspectionErrorMessage(fetchError)
      list.value = null
      throw fetchError
    }
  }

  async function setFilters(partial: Partial<InspectionListFilters>): Promise<void> {
    const next: InspectionListFilters = {
      ...filters.value,
      ...partial,
      page:
        partial.page ??
        (partial.search !== undefined ||
        partial.archived !== undefined ||
        partial.status !== undefined
          ? 1
          : filters.value.page),
    }

    await router.replace({ query: buildQuery(next) })
    await fetchInspections(next)
  }

  function scheduleSearch(value: string): void {
    if (searchDebounce) {
      clearTimeout(searchDebounce)
    }
    searchDebounce = setTimeout(() => {
      void setFilters({ search: value, page: 1 })
    }, 300)
  }

  async function createInspection(input: CreateInspectionInput = {}): Promise<InspectionResponse> {
    const response = await requestFetch<InspectionResponse>(listEndpoint.value, {
      method: 'POST',
      body: input,
    })
    await fetchInspections({ ...filters.value, page: 1 })
    return response
  }

  watch(
    () => [id.value, route.query] as const,
    () => {
      if (id.value) {
        void fetchInspections()
      }
    },
    { immediate: true },
  )

  return {
    list,
    status,
    error,
    filters,
    fetchInspections,
    setFilters,
    scheduleSearch,
    createInspection,
  }
}

function parseArchivedFilter(value: unknown): InspectionArchivedFilter {
  if (value === 'true' || value === 'archived') {
    return 'archived'
  }
  if (value === 'all') {
    return 'all'
  }
  return DEFAULT_FILTERS.archived
}

function parseStatus(value: unknown): InspectionListFilters['status'] {
  if (typeof value !== 'string' || !value) {
    return ''
  }
  return value as InspectionStatus
}

function parsePage(value: unknown): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_FILTERS.page
}

function parsePageSize(value: unknown): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_FILTERS.pageSize
}

function parseSort(value: unknown): InspectionSort {
  return value === 'oldest' ? 'oldest' : DEFAULT_FILTERS.sort
}

export function extractInspectionErrorMessage(error: unknown, fallback?: string): string {
  const fetchError = error as {
    data?: { error?: { code?: string; message?: string } }
  }
  return fetchError.data?.error?.message ?? fallback ?? 'Er is iets misgegaan.'
}

export function isInspectionVersionConflict(error: unknown): boolean {
  const fetchError = error as { data?: { error?: { code?: string } } }
  return fetchError.data?.error?.code === 'INSPECTION_VERSION_CONFLICT'
}
