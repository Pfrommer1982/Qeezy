import { parseCustomerListQuery } from '~/lib/customer/customer.validation'
import { toCustomerListResponse } from '~/types/customer'
import { requireTenantContext } from '../../utils/tenant-context'
import { assertCustomerDatabaseConfigured, getCustomerService } from '../../utils/customer-services'
import { handleCustomerRouteError } from '../../utils/customer-route-error'
import {
  getE2eMockCustomerListResponse,
  parseE2eCustomerListQuery,
} from '../../utils/e2e-customers'
import { hasE2eMockSession } from '../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  if (hasE2eMockSession(event)) {
    const query = parseE2eCustomerListQuery(getQuery(event))
    return getE2eMockCustomerListResponse(query)
  }

  assertCustomerDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const query = parseCustomerListQuery(getQuery(event) as Record<string, unknown>)
    const customerService = getCustomerService()
    const result = await customerService.listCustomers(tenant, query)
    return toCustomerListResponse(result)
  } catch (error) {
    handleCustomerRouteError(event, error)
  }
})
