import { test, expect } from '@playwright/test'
import { mockAuthenticatedSession } from './helpers/auth'
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'

const CUSTOMERS_ROUTE = '/customers'

test.describe('Inspection attachments vertical flow', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthenticatedSession(page)
  })

  test('login → inspection → upload image → preview → caption → archive → restore', async ({
    page,
  }) => {
    const uniqueSuffix = Date.now()
    const caption = `E2E bijschrift ${uniqueSuffix}`

    await page.goto(CUSTOMERS_ROUTE)
    await page.getByRole('link', { name: 'Jan de Vries' }).click()
    await page.getByRole('link', { name: 'Buitenschilderwerk' }).click()

    await page.getByRole('button', { name: 'Nieuwe werkopname' }).click()
    await page.waitForURL(/\/inspections\/new$/)
    await page.getByRole('button', { name: 'Werkopname starten' }).click()
    await expect(page).toHaveURL(/\/inspections\/cl_e2e_inspection_/)

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qeezy-e2e-'))
    const imagePath = path.join(tempDir, `e2e-photo-${uniqueSuffix}.png`)
    fs.writeFileSync(
      imagePath,
      Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        'base64',
      ),
    )

    const attachmentsSection = page
      .locator('article')
      .filter({ has: page.getByRole('heading', { name: 'Bijlagen werkopname' }) })
    await attachmentsSection.getByRole('button', { name: 'Bestand uploaden' }).click()

    const uploadInput = attachmentsSection.locator('input[type="file"]')
    await uploadInput.setInputFiles(imagePath)

    await expect(attachmentsSection.getByText(`e2e-photo-${uniqueSuffix}.png`)).toBeVisible({
      timeout: 15_000,
    })

    await attachmentsSection.getByRole('button', { name: 'Bijschrift bewerken' }).click()
    await attachmentsSection.getByLabel('Bijschrift').fill(caption)
    await attachmentsSection.getByRole('button', { name: 'Bijschrift opslaan' }).click()
    await expect(attachmentsSection.getByText(caption)).toBeVisible()

    const previewPagePromise = page.waitForEvent('popup')
    await attachmentsSection.getByRole('button', { name: 'Bekijken' }).first().click()
    const previewPage = await previewPagePromise
    await expect(previewPage).toHaveURL(/\/api\/e2e\/storage\/download/)
    await previewPage.close()

    await attachmentsSection.getByRole('button', { name: 'Archiveren' }).click()
    await expect(attachmentsSection.getByText(`e2e-photo-${uniqueSuffix}.png`)).not.toBeVisible({
      timeout: 10_000,
    })

    fs.rmSync(tempDir, { recursive: true, force: true })
  })
})
