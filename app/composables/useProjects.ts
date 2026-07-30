import type {
  CreateProjectInput,
  ProjectListResponse,
  ProjectResponse,
  ProjectSort,
  ProjectStatus,
  UpdateProjectInput,
} from '~/types/project'

export type ProjectArchivedFilter = 'active' | 'archived' | 'all'

export interface ProjectListFilters {
  search: string
  status: ProjectStatus | ''
  customerId: string
  archived: ProjectArchivedFilter
  page: number
  pageSize: number
  sort: ProjectSort
}

const DEFAULT_FILTERS: ProjectListFilters = {
  search: '',
  status: '',
  customerId: '',
  archived: 'active',
  page: 1,
  pageSize: 20,
  sort: 'newest',
}

function projectsStateScope(defaults: Partial<ProjectListFilters>): string {
  return defaults.customerId ? `customer-${defaults.customerId}` : 'global'
}

export function useProjects(defaults: Partial<ProjectListFilters> = {}) {
  const route = useRoute()
  const router = useRouter()
  const requestFetch = useRequestFetch()

  const baseDefaults = { ...DEFAULT_FILTERS, ...defaults }
  const stateScope = projectsStateScope(baseDefaults)

  const list = useState<ProjectListResponse | null>(`projects-list-${stateScope}`, () => null)
  const status = useState<'idle' | 'loading' | 'ready' | 'error'>(
    `projects-status-${stateScope}`,
    () => 'idle',
  )
  const error = useState<string | null>(`projects-error-${stateScope}`, () => null)

  let searchDebounce: ReturnType<typeof setTimeout> | null = null
  let fetchGeneration = 0

  const filters = computed<ProjectListFilters>(() => ({
    search: typeof route.query.search === 'string' ? route.query.search : baseDefaults.search,
    status: parseStatus(route.query.status) ?? baseDefaults.status,
    customerId:
      typeof route.query.customerId === 'string' ? route.query.customerId : baseDefaults.customerId,
    archived: parseArchivedFilter(route.query.archived) ?? baseDefaults.archived,
    page: parsePage(route.query.page),
    pageSize: parsePageSize(route.query.pageSize),
    sort: parseSort(route.query.sort),
  }))

  const listEndpoint = computed(() =>
    baseDefaults.customerId
      ? `/api/customers/${baseDefaults.customerId}/projects`
      : '/api/projects',
  )

  function buildQuery(current: ProjectListFilters): Record<string, string> {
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
    if (current.customerId && listEndpoint.value === '/api/projects') {
      query.customerId = current.customerId
    }
    if (current.archived !== 'active') {
      query.archived = current.archived
    }

    return query
  }

  async function fetchProjects(nextFilters = filters.value): Promise<ProjectListResponse | null> {
    const generation = ++fetchGeneration
    const endpoint = listEndpoint.value
    const query = buildQuery(nextFilters)

    status.value = 'loading'
    error.value = null

    try {
      const response = await requestFetch<ProjectListResponse>(endpoint, { query })
      if (generation !== fetchGeneration) {
        return null
      }
      list.value = response
      status.value = 'ready'
      return response
    } catch (fetchError) {
      if (generation !== fetchGeneration) {
        return null
      }
      status.value = 'error'
      error.value = extractErrorMessage(fetchError)
      list.value = null
      throw fetchError
    }
  }

  async function setFilters(partial: Partial<ProjectListFilters>): Promise<void> {
    const next: ProjectListFilters = {
      ...filters.value,
      ...partial,
      page:
        partial.page ??
        (partial.search !== undefined ||
        partial.archived !== undefined ||
        partial.status !== undefined ||
        partial.customerId !== undefined
          ? 1
          : filters.value.page),
    }

    await router.replace({ query: buildQuery(next) })
    await fetchProjects(next)
  }

  function scheduleSearch(value: string): void {
    if (searchDebounce) {
      clearTimeout(searchDebounce)
    }
    searchDebounce = setTimeout(() => {
      void setFilters({ search: value, page: 1 })
    }, 300)
  }

  async function createProject(input: CreateProjectInput): Promise<ProjectResponse> {
    const response = await requestFetch<ProjectResponse>('/api/projects', {
      method: 'POST',
      body: input,
    })
    await fetchProjects({ ...filters.value, page: 1 })
    return response
  }

  watch(
    () => route.query,
    () => {
      void fetchProjects(filters.value)
    },
    { immediate: true },
  )

  return {
    list,
    status,
    error,
    filters,
    fetchProjects,
    setFilters,
    scheduleSearch,
    createProject,
  }
}

export function useProject(projectId: MaybeRef<string>) {
  const id = computed(() => unref(projectId))
  const requestFetch = useRequestFetch()

  const project = ref<ProjectResponse | null>(null)
  const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const error = ref<string | null>(null)

  let fetchPromise: Promise<ProjectResponse | null> | null = null

  async function fetchProject(): Promise<ProjectResponse | null> {
    if (!id.value) {
      return null
    }

    status.value = 'loading'
    error.value = null

    try {
      const response = await requestFetch<ProjectResponse>(`/api/projects/${id.value}`)
      project.value = response
      status.value = 'ready'
      return response
    } catch (fetchError) {
      status.value = 'error'
      error.value = extractErrorMessage(fetchError)
      project.value = null
      throw fetchError
    }
  }

  async function ensureProject(): Promise<ProjectResponse | null> {
    if (status.value === 'ready' && project.value) {
      return project.value
    }

    if (!fetchPromise) {
      fetchPromise = fetchProject().finally(() => {
        fetchPromise = null
      })
    }

    return fetchPromise
  }

  async function updateProject(input: UpdateProjectInput): Promise<ProjectResponse> {
    const response = await requestFetch<ProjectResponse>(`/api/projects/${id.value}`, {
      method: 'PATCH',
      body: input,
    })
    project.value = response
    status.value = 'ready'
    return response
  }

  async function changeStatus(nextStatus: ProjectStatus): Promise<ProjectResponse> {
    const response = await requestFetch<ProjectResponse>(`/api/projects/${id.value}/status`, {
      method: 'POST',
      body: { status: nextStatus },
    })
    project.value = response
    return response
  }

  async function archiveProject(): Promise<ProjectResponse> {
    const response = await requestFetch<ProjectResponse>(`/api/projects/${id.value}/archive`, {
      method: 'POST',
    })
    project.value = response
    return response
  }

  async function restoreProject(): Promise<ProjectResponse> {
    const response = await requestFetch<ProjectResponse>(`/api/projects/${id.value}/restore`, {
      method: 'POST',
    })
    project.value = response
    return response
  }

  watch(id, () => {
    project.value = null
    status.value = 'idle'
    error.value = null
    void fetchProject()
  })

  return {
    project,
    status,
    error,
    fetchProject,
    ensureProject,
    updateProject,
    changeStatus,
    archiveProject,
    restoreProject,
  }
}

function parseArchivedFilter(value: unknown): ProjectArchivedFilter {
  if (value === 'true' || value === 'archived') {
    return 'archived'
  }
  if (value === 'all') {
    return 'all'
  }
  return DEFAULT_FILTERS.archived
}

function parseStatus(value: unknown): ProjectListFilters['status'] {
  if (typeof value !== 'string' || !value) {
    return ''
  }
  return value as ProjectStatus
}

function parsePage(value: unknown): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_FILTERS.page
}

function parsePageSize(value: unknown): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_FILTERS.pageSize
}

function parseSort(value: unknown): ProjectSort {
  if (
    value === 'oldest' ||
    value === 'reference_asc' ||
    value === 'reference_desc' ||
    value === 'title_asc' ||
    value === 'title_desc'
  ) {
    return value
  }
  return DEFAULT_FILTERS.sort
}

function extractErrorMessage(error: unknown): string {
  const fetchError = error as { data?: { error?: { message?: string } } }
  return fetchError.data?.error?.message ?? 'Er is iets misgegaan.'
}
