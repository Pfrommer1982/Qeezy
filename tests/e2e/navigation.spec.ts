import { test, expect } from '@playwright/test'
import { LOGIN_WITH_RETURN_PATH, mockAuthenticatedSession } from './helpers/auth'

test.describe('Navigation', () => {
  test('unauthenticated dashboard access redirects to login', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(LOGIN_WITH_RETURN_PATH)
  })

  test('authenticated users are redirected away from login', async ({ page }) => {
    await mockAuthenticatedSession(page)
    await page.goto('/login')
    await expect(page).toHaveURL(/\/dashboard$/)
  })

  test('sidebar shows dashboard link when authenticated', async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name === 'mobile',
      'Sidebar navigation is hidden on mobile viewports',
    )

    await mockAuthenticatedSession(page)
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()

    const dashboardLink = page.getByRole('link', { name: 'Dashboard' })
    await expect(dashboardLink).toBeVisible()
    await expect(dashboardLink).toHaveAttribute('aria-current', 'page')
  })

  test('login is accessible via direct URL when unauthenticated', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Inloggen' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Registreren' })).toBeVisible()
  })
})
