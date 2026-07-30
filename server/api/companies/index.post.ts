import { CompanyError } from '~/lib/company/company.errors'
import { validateCreateCompanyInput } from '~/lib/company/company.validation'
import { toCompanyResponse } from '~/types/company'
import { requireAuthenticatedUser } from '../../utils/tenant-context'
import {
  assertCompanyDatabaseConfigured,
  getCompanyService,
} from '../../utils/company-services'
import { handleCompanyRouteError } from '../../utils/company-route-error'

export default defineEventHandler(async (event) => {
  assertCompanyDatabaseConfigured(event)

  try {
    const authUser = requireAuthenticatedUser(event)
    const body = await readBody(event)
    const input = validateCreateCompanyInput(body)
    const companyService = getCompanyService()
    const company = await companyService.createInitialCompany(authUser, input)

    setResponseStatus(event, 201)
    return toCompanyResponse(company)
  } catch (error) {
    handleCompanyRouteError(event, error)
  }
})
