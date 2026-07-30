import { ROUTES } from '~/config/routes'
import { resolveCompanyRedirect } from '~/utils/company-routes'

export default defineNuxtRouteMiddleware(async (to) => {
  const { isAuthenticated } = useSession()

  if (!isAuthenticated.value) {
    return
  }

  const { ensureCompany, hasCompany } = useCurrentCompany()
  await ensureCompany()

  const requestedReturnPath =
    typeof to.query.redirect === 'string' ? to.query.redirect : undefined

  const redirect = resolveCompanyRedirect(
    to.path,
    hasCompany.value,
    ROUTES.COMPANY_ONBOARDING,
    ROUTES.DASHBOARD,
    requestedReturnPath,
  )

  if (redirect) {
    return navigateTo(redirect, { redirectCode: 302 })
  }
})
