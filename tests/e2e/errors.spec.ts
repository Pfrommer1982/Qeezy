import { test, expect } from '@playwright/test'

test.describe('Errors', () => {
  test('unknown route renders 404 content', async ({ page }) => {
    await page.goto('/nonexistent-route')
    await expect(page.getByRole('heading', { name: 'Pagina niet gevonden' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Naar dashboard' })).toBeVisible()
  })
})

test.describe('Keyboard navigation', () => {
  test('escape closes mobile nav drawer', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/dashboard')

    await expect(page.getByRole('navigation', { name: 'Mobiele navigatie' })).toBeHidden()

    await page.getByRole('button', { name: 'Menu openen' }).click()
    await expect(page.getByRole('navigation', { name: 'Mobiele navigatie' })).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByRole('navigation', { name: 'Mobiele navigatie' })).toBeHidden()
  })

  test('tab moves focus through login form fields', async ({ page }) => {
    await page.goto('/login')

    await page.keyboard.press('Tab')
    await expect(page.locator('#login-email')).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(page.locator('#login-password')).toBeFocused()
  })
})
