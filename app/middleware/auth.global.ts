import { ROUTES } from '~/config/routes'
import { resolveAuthRedirect } from '~/utils/auth-routes'

export default defineNuxtRouteMiddleware(async (to) => {
  const { ensureSession, isAuthenticated } = useSession()

  await ensureSession()

  const requestedReturnPath =
    typeof to.query.redirect === 'string' ? to.query.redirect : undefined

  const redirect = resolveAuthRedirect(
    to.path,
    isAuthenticated.value,
    ROUTES.LOGIN,
    ROUTES.DASHBOARD,
    requestedReturnPath,
  )

  if (redirect) {
    return navigateTo(redirect, { redirectCode: 302 })
  }
})
