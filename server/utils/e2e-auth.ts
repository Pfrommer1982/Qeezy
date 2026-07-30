import { getCookie, type H3Event } from 'h3'
import type { SessionResponse } from '~/types/auth'
import type { CompanyResponse } from '~/types/company'

export const E2E_MOCK_SESSION_COOKIE = 'qeezy-e2e-mock-session'

export function isE2eAuthMockEnabled(): boolean {
  return process.env.E2E_AUTH_MOCK === 'true'
}

export function hasE2eMockSession(event: H3Event): boolean {
  if (!isE2eAuthMockEnabled()) {
    return false
  }

  return getCookie(event, E2E_MOCK_SESSION_COOKIE) === '1'
}

export function getE2eMockSessionResponse(): SessionResponse {
  return {
    user: {
      id: 'e2e-user-id',
      email: 'e2e@qeezy.dev',
      emailConfirmed: true,
    },
    expiresAt: 9999999999,
  }
}

export function getE2eMockCompanyResponse(): CompanyResponse {
  return {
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
  }
}
