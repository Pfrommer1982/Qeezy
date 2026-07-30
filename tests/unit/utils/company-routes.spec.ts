import { describe, expect, it } from 'vitest'
import {
  isCompanyOnboardingRoute,
  isCompanyRequiredRoute,
  resolveCompanyRedirect,
  sanitizeCompanyReturnPath,
} from '../../../app/utils/company-routes'
import { ROUTES } from '../../../app/config/routes'

describe('company routes', () => {
  it('detects company-required routes', () => {
    expect(isCompanyRequiredRoute('/dashboard')).toBe(true)
    expect(isCompanyRequiredRoute('/settings/company')).toBe(true)
    expect(isCompanyOnboardingRoute('/onboarding/company')).toBe(true)
    expect(isCompanyRequiredRoute('/onboarding/company')).toBe(false)
  })

  it('redirects authenticated users without a company to onboarding', () => {
    expect(
      resolveCompanyRedirect('/dashboard', false, ROUTES.COMPANY_ONBOARDING, ROUTES.DASHBOARD),
    ).toBe(ROUTES.COMPANY_ONBOARDING)
  })

  it('redirects users with a company away from onboarding', () => {
    expect(
      resolveCompanyRedirect(
        '/onboarding/company',
        true,
        ROUTES.COMPANY_ONBOARDING,
        ROUTES.DASHBOARD,
      ),
    ).toBe(ROUTES.DASHBOARD)
  })

  it('preserves safe return paths after onboarding', () => {
    expect(
      resolveCompanyRedirect(
        '/onboarding/company',
        true,
        ROUTES.COMPANY_ONBOARDING,
        ROUTES.DASHBOARD,
        '/dashboard',
      ),
    ).toBe('/dashboard')
  })

  it('blocks open redirects in company return paths', () => {
    expect(sanitizeCompanyReturnPath('https://evil.test')).toBeNull()
    expect(sanitizeCompanyReturnPath('/onboarding/company')).toBeNull()
    expect(sanitizeCompanyReturnPath('/dashboard')).toBe('/dashboard')
  })
})
