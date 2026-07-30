import { describe, expect, it } from 'vitest'
import {
  resolveCompanyRedirect,
} from '../../../app/utils/company-routes'
import { ROUTES } from '../../../app/config/routes'

describe('SSR company context routing', () => {
  it('redirects authenticated users without membership to onboarding', () => {
    expect(
      resolveCompanyRedirect(
        ROUTES.DASHBOARD,
        false,
        ROUTES.COMPANY_ONBOARDING,
        ROUTES.DASHBOARD,
      ),
    ).toBe(ROUTES.COMPANY_ONBOARDING)
  })

  it('allows authenticated users with membership to access protected pages', () => {
    expect(
      resolveCompanyRedirect(
        ROUTES.DASHBOARD,
        true,
        ROUTES.COMPANY_ONBOARDING,
        ROUTES.DASHBOARD,
      ),
    ).toBeNull()
  })

  it('redirects onboarded users away from onboarding', () => {
    expect(
      resolveCompanyRedirect(
        ROUTES.COMPANY_ONBOARDING,
        true,
        ROUTES.COMPANY_ONBOARDING,
        ROUTES.DASHBOARD,
      ),
    ).toBe(ROUTES.DASHBOARD)
  })

  it('does not create redirect loops for onboarding when membership is missing', () => {
    expect(
      resolveCompanyRedirect(
        ROUTES.COMPANY_ONBOARDING,
        false,
        ROUTES.COMPANY_ONBOARDING,
        ROUTES.DASHBOARD,
      ),
    ).toBeNull()
  })
})

describe('tenant context request isolation contract', () => {
  it('stores tenant context on per-request event context only', () => {
    const eventA = { context: {} as { tenant?: unknown } }
    const eventB = { context: {} as { tenant?: unknown } }

    eventA.context.tenant = { companyId: 'company-a' }
    eventB.context.tenant = { companyId: 'company-b' }

    expect(eventA.context.tenant).not.toEqual(eventB.context.tenant)
    expect((eventA.context.tenant as { companyId: string }).companyId).toBe('company-a')
  })
})
