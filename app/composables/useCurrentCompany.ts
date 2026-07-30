import type { CompanyResponse } from '~/types/company'

export type CompanyStatus = 'idle' | 'loading' | 'ready' | 'missing'

export function useCurrentCompany() {
  const company = useState<CompanyResponse | null>('current-company', () => null)
  const status = useState<CompanyStatus>('company-status', () => 'idle')
  const requestFetch = useRequestFetch()

  let ensureCompanyPromise: Promise<CompanyResponse | null> | null = null

  const hasCompany = computed(() => status.value === 'ready' && Boolean(company.value))
  const isLoading = computed(() => status.value === 'loading')

  async function fetchCurrentCompany(): Promise<CompanyResponse | null> {
    status.value = 'loading'

    try {
      const response = await requestFetch<CompanyResponse>('/api/companies/current')
      company.value = response
      status.value = 'ready'
      return response
    } catch (error) {
      const fetchError = error as { statusCode?: number; data?: { error?: { code?: string } } }
      if (
        fetchError.statusCode === 404 ||
        fetchError.data?.error?.code === 'COMPANY_NOT_FOUND' ||
        fetchError.data?.error?.code === 'TENANT_MEMBERSHIP_MISSING'
      ) {
        company.value = null
        status.value = 'missing'
        return null
      }

      company.value = null
      status.value = 'idle'
      throw error
    }
  }

  async function ensureCompany(): Promise<CompanyResponse | null> {
    if (status.value === 'ready' || status.value === 'missing') {
      return company.value
    }

    if (!ensureCompanyPromise) {
      ensureCompanyPromise = fetchCurrentCompany().finally(() => {
        ensureCompanyPromise = null
      })
    }

    return ensureCompanyPromise
  }

  async function createCompany(input: Record<string, unknown>): Promise<CompanyResponse> {
    status.value = 'loading'
    const response = await requestFetch<CompanyResponse>('/api/companies', {
      method: 'POST',
      body: input,
    })
    company.value = response
    status.value = 'ready'
    return response
  }

  async function updateCompany(input: Record<string, unknown>): Promise<CompanyResponse> {
    status.value = 'loading'
    const response = await requestFetch<CompanyResponse>('/api/companies/current', {
      method: 'PATCH',
      body: input,
    })
    company.value = response
    status.value = 'ready'
    return response
  }

  function clearCompanyState(): void {
    company.value = null
    status.value = 'idle'
  }

  return {
    company,
    status,
    hasCompany,
    isLoading,
    fetchCurrentCompany,
    ensureCompany,
    createCompany,
    updateCompany,
    clearCompanyState,
  }
}
