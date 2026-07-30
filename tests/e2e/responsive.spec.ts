import { test, expect } from '@playwright/test'
import { mockAuthenticatedSession } from './helpers/auth'

test.describe('Responsive navigation', () => {
  test('mobile nav toggle opens and closes', async ({ page }) => {
    await mockAuthenticatedSession(page)
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/dashboard')

    const menuButton = page.getByRole('button', { name: 'Menu openen' })
    await expect(menuButton).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Mobiele navigatie' })).toBeHidden()

    await menuButton.click()
    await expect(page.getByRole('navigation', { name: 'Mobiele navigatie' })).toBeVisible()

    await page.getByRole('button', { name: 'Menu sluiten' }).click()
    await expect(page.getByRole('navigation', { name: 'Mobiele navigatie' })).toBeHidden()
  })

  test('desktop shows sidebar navigation', async ({ page }) => {
    await mockAuthenticatedSession(page)
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/dashboard')

    await expect(page.getByRole('navigation', { name: 'Hoofdnavigatie' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Menu openen' })).toBeHidden()
  })
})
