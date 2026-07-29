import { test, expect } from '@playwright/test'

test.describe('Navigation', () => {
  test('sidebar shows dashboard link and navigates', async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name === 'mobile',
      'Sidebar navigation is hidden on mobile viewports',
    )

    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()

    const dashboardLink = page.getByRole('link', { name: 'Dashboard' })
    await expect(dashboardLink).toBeVisible()
    await expect(dashboardLink).toHaveAttribute('aria-current', 'page')
  })

  test('login is accessible via direct URL, not main nav', async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name === 'mobile',
      'Sidebar navigation is hidden on mobile viewports',
    )

    await page.goto('/dashboard')
    await expect(page.getByRole('link', { name: 'Inloggen' })).toHaveCount(0)

    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Inloggen' })).toBeVisible()
  })
})
