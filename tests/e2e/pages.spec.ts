import { test, expect } from '@playwright/test'

test.describe('Pages', () => {
  test('dashboard renders feature layer empty state', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    await expect(page.getByText('Nog geen projecten')).toBeVisible()
    await expect(page.getByText('Openstaande offertes')).toHaveCount(0)
  })

  test('login renders expected heading', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Inloggen' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Binnenkort beschikbaar' })).toBeDisabled()
  })
})
