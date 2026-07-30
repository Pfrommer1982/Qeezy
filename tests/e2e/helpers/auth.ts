import type { Page } from '@playwright/test'

const mockSession = {
  user: {
    id: 'e2e-user-id',
    email: 'e2e@qeezy.dev',
    emailConfirmed: true,
  },
  expiresAt: 9999999999,
}

export const LOGIN_WITH_RETURN_PATH = /\/login(\?redirect=.*)?$/

export async function mockAuthenticatedSession(page: Page): Promise<void> {
  await page.context().addCookies([
    {
      name: 'qeezy-e2e-mock-session',
      value: '1',
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    },
  ])

  await page.route('**/api/auth/session', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockSession),
    })
  })

  await page.route('**/api/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ...mockSession, appUserId: null }),
    })
  })
}
