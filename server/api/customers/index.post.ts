import { validateCreateCustomerInput } from '~/lib/customer/customer.validation'
import { toCustomerResponse } from '~/types/customer'
import { requireTenantContext } from '../../utils/tenant-context'
import { assertCustomerDatabaseConfigured, getCustomerService } from '../../utils/customer-services'
import { handleCustomerRouteError } from '../../utils/customer-route-error'
import { createE2eMockCustomer } from '../../utils/e2e-customers'
import { hasE2eMockSession } from '../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  if (hasE2eMockSession(event)) {
    const body = await readBody(event)
    const input = validateCreateCustomerInput(body)
    const customer = createE2eMockCustomer(input)
    setResponseStatus(event, 201)
    return customer
  }

  assertCustomerDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const body = await readBody(event)
    const input = validateCreateCustomerInput(body)
    const customerService = getCustomerService()
    const customer = await customerService.createCustomer(tenant, input)

    setResponseStatus(event, 201)
    return toCustomerResponse(customer)
  } catch (error) {
    handleCustomerRouteError(event, error)
  }
})
