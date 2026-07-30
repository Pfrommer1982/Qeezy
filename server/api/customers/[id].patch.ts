import { validateCustomerId, validateUpdateCustomerInput } from '~/lib/customer/customer.validation'
import { toCustomerResponse } from '~/types/customer'
import { requireTenantContext } from '../../utils/tenant-context'
import { assertCustomerDatabaseConfigured, getCustomerService } from '../../utils/customer-services'
import { handleCustomerRouteError } from '../../utils/customer-route-error'
import { updateE2eMockCustomer } from '../../utils/e2e-customers'
import { hasE2eMockSession } from '../../utils/e2e-auth'

export default defineEventHandler(async (event) => {
  const id = validateCustomerId(getRouterParam(event, 'id'))

  if (hasE2eMockSession(event)) {
    const body = await readBody(event)
    const input = validateUpdateCustomerInput(body)
    const customer = updateE2eMockCustomer(id, input)
    if (!customer) {
      throw createError({ statusCode: 404 })
    }
    return customer
  }

  assertCustomerDatabaseConfigured(event)

  try {
    const tenant = await requireTenantContext(event)
    const body = await readBody(event)
    const input = validateUpdateCustomerInput(body)
    const customerService = getCustomerService()
    const customer = await customerService.updateCustomer(tenant, id, input)
    return toCustomerResponse(customer)
  } catch (error) {
    handleCustomerRouteError(event, error)
  }
})
