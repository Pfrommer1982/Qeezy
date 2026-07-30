import type {
  CustomerListResponse,
  CustomerResponse,
  CustomerSort,
  CreateCustomerInput,
  UpdateCustomerInput,
} from '~/types/customer'

export type CustomerArchivedFilter = 'active' | 'archived' | 'all'

export interface CustomerListFilters {
  search: string
  archived: CustomerArchivedFilter
  page: number
  pageSize: number
  sort: CustomerSort
}

const DEFAULT_FILTERS: CustomerListFilters = {
  search: '',
  archived: 'active',
  page: 1,
  pageSize: 20,
  sort: 'name_asc',
}

export function useCustomers() {
  const route = useRoute()
  const router = useRouter()
  const requestFetch = useRequestFetch()

  const list = useState<CustomerListResponse | null>('customers-list', () => null)
  const status = useState<'idle' | 'loading' | 'ready' | 'error'>('customers-status', () => 'idle')
  const error = useState<string | null>('customers-error', () => null)

  let fetchPromise: Promise<CustomerListResponse | null> | null = null
  let searchDebounce: ReturnType<typeof setTimeout> | null = null

  const filters = computed<CustomerListFilters>(() => ({
    search: typeof route.query.search === 'string' ? route.query.search : DEFAULT_FILTERS.search,
    archived: parseArchivedFilter(route.query.archived),
    page: parsePage(route.query.page),
    pageSize: parsePageSize(route.query.pageSize),
    sort: parseSort(route.query.sort),
  }))

  function buildQuery(current: CustomerListFilters): Record<string, string> {
    const query: Record<string, string> = {
      page: String(current.page),
      pageSize: String(current.pageSize),
      sort: current.sort,
    }

    if (current.search.trim()) {
      query.search = current.search.trim()
    }

    if (current.archived !== 'active') {
      query.archived = current.archived
    }

    return query
  }

  async function fetchCustomers(nextFilters = filters.value): Promise<CustomerListResponse | null> {
    status.value = 'loading'
    error.value = null

    try {
      const query = buildQuery(nextFilters)
      const response = await requestFetch<CustomerListResponse>('/api/customers', { query })
      list.value = response
      status.value = 'ready'
      return response
    } catch (fetchError) {
      status.value = 'error'
      error.value = extractErrorMessage(fetchError)
      list.value = null
      throw fetchError
    }
  }

  async function ensureCustomers(): Promise<CustomerListResponse | null> {
    if (status.value === 'ready' && list.value) {
      return list.value
    }

    if (!fetchPromise) {
      fetchPromise = fetchCustomers().finally(() => {
        fetchPromise = null
      })
    }

    return fetchPromise
  }

  async function setFilters(partial: Partial<CustomerListFilters>): Promise<void> {
    const next: CustomerListFilters = {
      ...filters.value,
      ...partial,
      page: partial.page ?? (partial.search !== undefined || partial.archived !== undefined ? 1 : filters.value.page),
    }

    await router.replace({ query: buildQuery(next) })
    await fetchCustomers(next)
  }

  function scheduleSearch(value: string): void {
    if (searchDebounce) {
      clearTimeout(searchDebounce)
    }

    searchDebounce = setTimeout(() => {
      void setFilters({ search: value, page: 1 })
    }, 300)
  }

  async function createCustomer(input: CreateCustomerInput): Promise<CustomerResponse> {
    const response = await requestFetch<CustomerResponse>('/api/customers', {
      method: 'POST',
      body: input,
    })
    await fetchCustomers({ ...filters.value, page: 1 })
    return response
  }

  function clearCustomersState(): void {
    list.value = null
    status.value = 'idle'
    error.value = null
  }

  watch(
    () => route.query,
    () => {
      void fetchCustomers()
    },
    { immediate: true },
  )

  return {
    list,
    status,
    error,
    filters,
    fetchCustomers,
    ensureCustomers,
    setFilters,
    scheduleSearch,
    createCustomer,
    clearCustomersState,
  }
}

export function useCustomer(customerId: MaybeRef<string>) {
  const id = computed(() => unref(customerId))
  const requestFetch = useRequestFetch()

  const customer = ref<CustomerResponse | null>(null)
  const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const error = ref<string | null>(null)

  let fetchPromise: Promise<CustomerResponse | null> | null = null

  async function fetchCustomer(): Promise<CustomerResponse | null> {
    if (!id.value) {
      return null
    }

    status.value = 'loading'
    error.value = null

    try {
      const response = await requestFetch<CustomerResponse>(`/api/customers/${id.value}`)
      customer.value = response
      status.value = 'ready'
      return response
    } catch (fetchError) {
      status.value = 'error'
      error.value = extractErrorMessage(fetchError)
      customer.value = null
      throw fetchError
    }
  }

  async function ensureCustomer(): Promise<CustomerResponse | null> {
    if (status.value === 'ready' && customer.value) {
      return customer.value
    }

    if (!fetchPromise) {
      fetchPromise = fetchCustomer().finally(() => {
        fetchPromise = null
      })
    }

    return fetchPromise
  }

  async function updateCustomer(input: UpdateCustomerInput): Promise<CustomerResponse> {
    const response = await requestFetch<CustomerResponse>(`/api/customers/${id.value}`, {
      method: 'PATCH',
      body: input,
    })
    customer.value = response
    status.value = 'ready'
    return response
  }

  async function archiveCustomer(): Promise<CustomerResponse> {
    const response = await requestFetch<CustomerResponse>(`/api/customers/${id.value}/archive`, {
      method: 'POST',
    })
    customer.value = response
    return response
  }

  async function restoreCustomer(): Promise<CustomerResponse> {
    const response = await requestFetch<CustomerResponse>(`/api/customers/${id.value}/restore`, {
      method: 'POST',
    })
    customer.value = response
    return response
  }

  watch(id, () => {
    customer.value = null
    status.value = 'idle'
    error.value = null
    void fetchCustomer()
  })

  return {
    customer,
    status,
    error,
    fetchCustomer,
    ensureCustomer,
    updateCustomer,
    archiveCustomer,
    restoreCustomer,
  }
}

function parseArchivedFilter(value: unknown): CustomerArchivedFilter {
  if (value === 'true' || value === 'archived') {
    return 'archived'
  }
  if (value === 'all') {
    return 'all'
  }
  return DEFAULT_FILTERS.archived
}

function parsePage(value: unknown): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_FILTERS.page
}

function parsePageSize(value: unknown): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_FILTERS.pageSize
}

function parseSort(value: unknown): CustomerSort {
  if (value === 'name_desc' || value === 'newest' || value === 'oldest') {
    return value
  }
  return DEFAULT_FILTERS.sort
}

function extractErrorMessage(error: unknown): string {
  const fetchError = error as { data?: { error?: { message?: string } } }
  return fetchError.data?.error?.message ?? 'Er is iets misgegaan.'
}
