import { test, expect } from '@playwright/test'
import { LOGIN_WITH_RETURN_PATH } from './helpers/auth'

test.describe('Pages', () => {
  test('dashboard redirects unauthenticated users to login', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(LOGIN_WITH_RETURN_PATH)
    await expect(page.getByRole('heading', { name: 'Inloggen' })).toBeVisible()
  })

  test('login renders sign-in form', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Inloggen' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Inloggen' })).toBeEnabled()
    await expect(page.getByRole('button', { name: 'Doorgaan met Google' })).toBeVisible()
    await expect(page.getByLabel('E-mailadres')).toBeVisible()
  })

  test('signup renders registration form', async ({ page }) => {
    await page.goto('/signup')
    await expect(page.getByRole('heading', { name: 'Registreren' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Account aanmaken' })).toBeEnabled()
  })

  test('forgot password renders reset request form', async ({ page }) => {
    await page.goto('/forgot-password')
    await expect(page.getByRole('heading', { name: 'Wachtwoord vergeten' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Verstuur resetlink' })).toBeEnabled()
  })
})
