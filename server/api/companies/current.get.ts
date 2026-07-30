import { TenantError } from '~/lib/tenant/tenant.errors'
import { toCompanyResponse } from '~/types/company'
import { resolveTenantContext } from '../../utils/tenant-context'
import {
  assertCompanyDatabaseConfigured,
  getCompanyService,
} from '../../utils/company-services'
import { handleCompanyRouteError } from '../../utils/company-route-error'
import {
  getE2eMockCompanyResponse,
  hasE2eMockSession,
} from '../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  if (hasE2eMockSession(event)) {
    return getE2eMockCompanyResponse()
  }

  assertCompanyDatabaseConfigured(event)

  try {
    const tenant = await resolveTenantContext(event)

    if (!tenant) {
      throw new TenantError('TENANT_MEMBERSHIP_MISSING')
    }

    const companyService = getCompanyService()
    const company = await companyService.getCurrentCompany(tenant)

    if (!company) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }

    return toCompanyResponse(company)
  } catch (error) {
    handleCompanyRouteError(event, error)
  }
})
