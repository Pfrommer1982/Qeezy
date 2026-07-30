import { test, expect } from '@playwright/test'
import { mockAuthenticatedSession } from './helpers/auth'

const CUSTOMERS_ROUTE = '/customers'

test.describe('Customer vertical flow', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthenticatedSession(page)

    await page.route('**/api/companies/current', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'e2e-company-id',
          name: 'E2E Schildersbedrijf',
          slug: 'e2e-schildersbedrijf',
          email: 'e2e@qeezy.dev',
          phone: null,
          website: null,
          street: null,
          houseNumber: null,
          postalCode: null,
          city: null,
          country: 'NL',
          vatNumber: null,
          chamberOfCommerceNumber: null,
          logoUrl: null,
          onboardingStatus: 'COMPLETE',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        }),
      })
    })

    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: { id: 'e2e-user-id', email: 'e2e@qeezy.dev', emailConfirmed: true },
          expiresAt: 9999999999,
          appUserId: 'e2e-app-user-id',
          tenant: {
            role: 'OWNER',
            permissions: [
              'customer:read',
              'customer:create',
              'customer:update',
              'customer:archive',
              'customer:restore',
            ],
          },
        }),
      })
    })
  })

  test('login → customers → create → edit → archive → restore', async ({ page }) => {
    const uniqueSuffix = Date.now()
    const firstName = 'E2E'
    const lastName = `Klant${uniqueSuffix}`
    const displayName = `${firstName} ${lastName}`

    await page.goto(CUSTOMERS_ROUTE)
    await expect(page.getByRole('heading', { name: 'Klanten' })).toBeVisible()

    await page.getByRole('link', { name: 'Nieuwe klant' }).first().click()
    await expect(page.getByRole('heading', { name: 'Nieuwe klant' })).toBeVisible()

    await page.getByLabel('Voornaam').fill(firstName)
    await page.getByLabel('Achternaam').fill(lastName)
    await page.getByRole('button', { name: 'Klant opslaan' }).click()

    await expect(page.getByRole('heading', { name: displayName })).toBeVisible()
    await expect(page).toHaveURL(/\/customers\/cl_e2e_customer_/)

    const customerPath = new URL(page.url()).pathname

    await page.getByRole('button', { name: 'Bewerken' }).click()
    await page.getByLabel('Notities').fill('E2E notitie')
    await page.getByRole('button', { name: 'Wijzigingen opslaan' }).click()
    await expect(page.getByText('Klantgegevens opgeslagen.')).toBeVisible()

    await page.reload()
    await expect(page.getByText('E2E notitie')).toBeVisible()

    await page.getByRole('button', { name: 'Archiveren' }).click()
    await page.getByRole('button', { name: 'Ja, archiveren' }).click()
    await expect(page).toHaveURL(/\/customers(\?.*archived=(archived|true))?/)
    await expect(page.locator('#customer-archived-filter')).toHaveValue('archived')
    await expect(page.getByRole('link', { name: displayName })).toBeVisible()

    await page.goto(customerPath)
    await page.getByRole('button', { name: 'Herstellen' }).click()
    await expect(page.getByText('Klant hersteld.')).toBeVisible()
  })
})
