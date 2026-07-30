import { test, expect } from '@playwright/test'
import { mockAuthenticatedSession } from './helpers/auth'

const CUSTOMERS_ROUTE = '/customers'

test.describe('Project vertical flow', () => {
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
              'project:read',
              'project:create',
              'project:update',
              'project:change_status',
              'project:archive',
              'project:restore',
            ],
          },
        }),
      })
    })

    await page.route('**/api/customers*', async (route) => {
      if (route.request().method() === 'GET' && route.request().url().includes('/projects')) {
        await route.continue()
        return
      }

      if (route.request().url().endsWith('/api/customers') || route.request().url().includes('/api/customers?')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            items: [
              {
                id: 'cl_e2e_customer_private01',
                type: 'PRIVATE',
                displayName: 'Jan de Vries',
                firstName: 'Jan',
                lastName: 'de Vries',
                companyName: null,
                email: 'jan@example.nl',
                phone: '+31 6 11111111',
                secondaryPhone: null,
                street: 'Keizersgracht',
                houseNumber: '10',
                houseNumberAddition: null,
                postalCode: '1015 AA',
                city: 'Amsterdam',
                country: 'NL',
                notes: null,
                archivedAt: null,
                createdAt: '2026-01-01T00:00:00.000Z',
                updatedAt: '2026-01-01T00:00:00.000Z',
              },
            ],
            total: 1,
            page: 1,
            pageSize: 100,
            totalPages: 1,
          }),
        })
        return
      }

      await route.continue()
    })
  })

  test('customer → create project → edit → status → archive → restore', async ({ page }) => {
    const uniqueSuffix = Date.now()
    const projectTitle = `E2E Project ${uniqueSuffix}`

    await page.goto(CUSTOMERS_ROUTE)
    await page.getByRole('link', { name: 'Jan de Vries' }).click()

    await page.getByRole('link', { name: 'Nieuw project' }).click()
    await expect(page.getByRole('heading', { name: 'Nieuw project' })).toBeVisible()

    await page.getByLabel('Titel').fill(projectTitle)
    await page.getByRole('button', { name: 'Project opslaan' }).click()

    await expect(page.getByRole('heading', { name: projectTitle })).toBeVisible()
    await expect(page).toHaveURL(/\/projects\/cl_e2e_project_/)

    const projectPath = new URL(page.url()).pathname

    await page.getByRole('link', { name: 'Jan de Vries' }).click()
    await expect(page.getByRole('heading', { name: 'Jan de Vries' })).toBeVisible()
    await expect(page.locator(`a[href="${projectPath}"]`)).toBeVisible()

    await page.goto(projectPath)
    await expect(page.getByRole('heading', { name: projectTitle })).toBeVisible()

    await page.getByRole('button', { name: 'Bewerken' }).click()
    await page.getByLabel('Interne notities').fill('E2E project notitie')
    await page.getByRole('button', { name: 'Wijzigingen opslaan' }).click()
    await expect(page.getByText('Projectgegevens opgeslagen.')).toBeVisible()

    await page.reload()
    await expect(page.getByText('E2E project notitie')).toBeVisible()

    await page.locator('#project-status').selectOption('INTAKE')
    await page.getByRole('button', { name: 'Status toepassen' }).click()
    await expect(page.getByText('Projectstatus bijgewerkt.')).toBeVisible()

    const archivedListResponse = page.waitForResponse(
      (response) =>
        response.request().method() === 'GET' &&
        response.url().includes('/api/projects') &&
        response.url().includes('archived=archived') &&
        response.ok(),
    )

    await page.getByRole('button', { name: 'Archiveren' }).click()
    await page.getByRole('button', { name: 'Ja, archiveren' }).click()
    await expect(page).toHaveURL(/\/projects(\?.*archived=archived)?/)
    await archivedListResponse

    const archivedProjectLink = page.getByRole('link', {
      name: projectTitle,
      exact: true,
    })
    await expect(archivedProjectLink).toBeVisible({ timeout: 15_000 })
    await archivedProjectLink.click()
    await expect(page.getByRole('heading', { name: projectTitle })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Herstellen' })).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: 'Herstellen' }).click()
    await expect(page.getByText('Project hersteld.')).toBeVisible()
  })
})
