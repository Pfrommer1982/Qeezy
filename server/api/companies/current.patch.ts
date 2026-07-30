import { validateUpdateCompanyInput } from '~/lib/company/company.validation'
import { toCompanyResponse } from '~/types/company'
import { requireTenantContext } from '../../utils/tenant-context'
import {
  assertCompanyDatabaseConfigured,
  getCompanyService,
} from '../../utils/company-services'
import { handleCompanyRouteError } from '../../utils/company-route-error'

export default defineEventHandler(async (event) => {
  assertCompanyDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const body = await readBody(event)
    const input = validateUpdateCompanyInput(body)
    const companyService = getCompanyService()
    const company = await companyService.updateCurrentCompany(tenant, input)

    return toCompanyResponse(company)
  } catch (error) {
    handleCompanyRouteError(event, error)
  }
})
