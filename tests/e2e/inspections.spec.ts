import { test, expect } from '@playwright/test'
import { mockAuthenticatedSession } from './helpers/auth'

const CUSTOMERS_ROUTE = '/customers'

const INSPECTION_PERMISSIONS = [
  'customer:read',
  'project:read',
  'project:create',
  'inspection:read',
  'inspection:create',
  'inspection:update',
  'inspection:mark_ready',
  'inspection:reopen',
  'inspection:archive',
  'inspection:restore',
]

test.describe('Inspection vertical flow', () => {
  test.setTimeout(120_000)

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
            permissions: INSPECTION_PERMISSIONS,
          },
        }),
      })
    })

    await page.route('**/api/customers*', async (route) => {
      if (route.request().method() === 'GET' && route.request().url().includes('/projects')) {
        await route.continue()
        return
      }

      if (
        route.request().url().endsWith('/api/customers') ||
        route.request().url().includes('/api/customers?')
      ) {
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

  test('login → customer → project → create inspection → areas → surfaces → ready → archive → restore', async ({
    page,
  }) => {
    const uniqueSuffix = Date.now()
    const inspectionTitle = `E2E Werkopname ${uniqueSuffix}`
    const areaName = `E2E Ruimte ${uniqueSuffix}`
    const wallName = `E2E Wand ${uniqueSuffix}`
    const ceilingName = `E2E Plafond ${uniqueSuffix}`

    await page.goto(CUSTOMERS_ROUTE)
    await page.getByRole('link', { name: 'Jan de Vries' }).click()

    await page.getByRole('link', { name: 'Buitenschilderwerk' }).click()
    await expect(page.getByRole('heading', { name: 'Buitenschilderwerk' })).toBeVisible()

    const projectPath = new URL(page.url()).pathname

    await page.getByRole('button', { name: 'Nieuwe werkopname' }).click()
    await page.waitForURL(/\/inspections\/new$/)
    await expect(page.getByRole('heading', { name: 'Nieuwe werkopname' })).toBeVisible()
    await page.getByRole('button', { name: 'Werkopname starten' }).click()
    await expect(page).toHaveURL(/\/inspections\/cl_e2e_inspection_/)

    await page.getByRole('button', { name: 'Gegevens bewerken' }).click()
    await page.getByLabel('Titel').fill(inspectionTitle)
    await page.getByRole('button', { name: 'Gegevens opslaan' }).click()
    await expect(page.getByText('Gegevens opgeslagen.')).toBeVisible()
    await expect(page.getByRole('heading', { name: inspectionTitle })).toBeVisible()

    const inspectionPath = new URL(page.url()).pathname

    await page.getByRole('button', { name: 'Ruimte toevoegen' }).click()
    await page.getByLabel('Naam ruimte').fill(areaName)
    await page.getByLabel('Type ruimte').selectOption('ROOM')
    await page.getByRole('button', { name: 'Ruimte opslaan' }).click()
    await expect(page.getByText('Ruimte opgeslagen.')).toBeVisible()
    await expect(page.getByText(areaName)).toBeVisible()

    await page.getByRole('button', { name: 'Oppervlak toevoegen' }).first().click()
    await page.getByLabel('Naam oppervlak').fill(wallName)
    await page.getByLabel('Type oppervlak').selectOption('WALL')
    await page.getByLabel('Breedte (m)').fill('4')
    await page.getByLabel('Hoogte (m)').fill('2.5')
    await page.getByLabel('Ondergrond').selectOption('PLASTER')
    await page.getByLabel('Staat').selectOption('FAIR')
    await page.getByRole('checkbox', { name: 'Schuren' }).check()
    await page.getByRole('checkbox', { name: 'Gronden' }).check()
    await page.getByRole('checkbox', { name: 'Aflakken' }).check()
    await page.getByRole('button', { name: 'Oppervlak opslaan' }).click()
    await expect(page.getByText('Oppervlak opgeslagen.')).toBeVisible()

    await page.getByRole('button', { name: 'Aftrek toevoegen' }).first().click()
    await page.getByLabel('Omschrijving').fill('Deur')
    await page.getByLabel('Type aftrek').selectOption('DOOR')
    await page.getByLabel('Breedte (m)').last().fill('0.9')
    await page.getByLabel('Hoogte (m)').last().fill('2.1')
    await page.getByRole('button', { name: 'Aftrek opslaan' }).click()
    await expect(page.getByText('Aftrek opgeslagen.')).toBeVisible()

    await page.reload()
    await expect(page.getByRole('heading', { name: inspectionTitle })).toBeVisible()
    await expect(page.getByLabel('Naam oppervlak')).toHaveValue(wallName, { timeout: 15_000 })
    await expect(page.getByLabel('Omschrijving')).toHaveValue('Deur')

    await page.getByRole('button', { name: 'Oppervlak toevoegen' }).first().click()
    await page.getByLabel('Naam oppervlak').last().fill(ceilingName)
    await page.getByLabel('Type oppervlak').last().selectOption('CEILING')
    await page.getByLabel('Breedte (m)').last().fill('4')
    await page.getByLabel('Hoogte (m)').last().fill('3')
    await page.getByLabel('Ondergrond').last().selectOption('PLASTERBOARD')
    await page.getByLabel('Staat').last().selectOption('GOOD')
    await page.getByRole('checkbox', { name: 'Reinigen' }).last().check()
    await page.getByRole('checkbox', { name: 'Aflakken' }).last().check()
    await page.getByRole('button', { name: 'Oppervlak opslaan' }).last().click()
    await expect(page.getByText('Oppervlak opgeslagen.')).toBeVisible()

    await page.getByRole('button', { name: 'Markeer als gereed' }).click()
    await page.getByRole('button', { name: 'Ja, gereed markeren' }).click()
    await expect(page.getByText('Werkopname gemarkeerd als gereed.')).toBeVisible()
    await expect(page.getByText('Gereed', { exact: true })).toBeVisible()

    await expect(page.getByRole('heading', { name: 'Samenvatting' })).toBeVisible()
    await expect(page.getByText(/ruimtes · .* oppervlakken/)).toBeVisible()

    await page.getByRole('button', { name: 'Heropenen' }).click()
    await page.getByRole('button', { name: 'Ja, heropenen' }).click()
    await expect(page.getByText('Werkopname heropend.')).toBeVisible()

    await page.getByRole('button', { name: 'Gegevens bewerken' }).click()
    const generalNotesField = page.getByLabel('Algemene opmerkingen')
    await expect(generalNotesField).toBeVisible({ timeout: 15_000 })
    await generalNotesField.fill(`E2E notitie ${uniqueSuffix}`)
    await page.getByRole('button', { name: 'Gegevens opslaan' }).click()
    await expect(page.getByText('Gegevens opgeslagen.')).toBeVisible()

    await page.getByRole('button', { name: 'Markeer als gereed' }).click()
    await page.getByRole('button', { name: 'Ja, gereed markeren' }).click()
    await expect(page.getByText('Werkopname gemarkeerd als gereed.')).toBeVisible()

    await page.getByRole('button', { name: 'Archiveren' }).click()

    const archivedInspectionListResponse = page.waitForResponse(
      (response) =>
        response.request().method() === 'GET' &&
        response.url().includes('/inspections') &&
        response.url().includes('archived=archived') &&
        response.ok(),
    )

    await page.getByRole('button', { name: 'Ja, archiveren' }).click()
    await expect(page).toHaveURL(new RegExp(`${projectPath}/inspections(\\?.*archived=archived)?`))
    await archivedInspectionListResponse

    const archivedInspectionLink = page.getByRole('link', {
      name: inspectionTitle,
      exact: true,
    })
    await expect(archivedInspectionLink).toBeVisible({ timeout: 15_000 })

    await page.goto(inspectionPath)
    await expect(page.getByRole('button', { name: 'Herstellen' })).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: 'Herstellen' }).click()
    await expect(page.getByText('Werkopname hersteld.')).toBeVisible()
  })
})
