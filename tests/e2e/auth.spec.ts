import { test, expect } from '@playwright/test'
import { LOGIN_WITH_RETURN_PATH, mockAuthenticatedSession } from './helpers/auth'

test.describe('Auth middleware', () => {
  test('protects dashboard from guests', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(LOGIN_WITH_RETURN_PATH)
  })

  test('preserves return path when redirecting guests', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/redirect=(%2F|\/)dashboard/)
  })

  test('allows authenticated access to dashboard', async ({ page }) => {
    await mockAuthenticatedSession(page)
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  })

  test('shows logout control when authenticated', async ({ page }) => {
    await mockAuthenticatedSession(page)
    await page.route('**/api/auth/logout', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      })
    })

    await page.goto('/dashboard')
    await page.getByRole('button', { name: 'Uitloggen' }).click()
    await expect(page).toHaveURL(/\/login$/)
  })
})
