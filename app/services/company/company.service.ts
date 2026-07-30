import { CompanyError } from '~/lib/company/company.errors'
import { slugifyCompanyName } from '~/lib/company/company.validation'
import type { AuditService } from '~/services/audit/audit.service'
import type { TenantAuthorizationService } from '~/services/authorization/tenant-authorization.service'
import type { CompanyRepository } from '~/services/company/company.repository'
import {
  COMPANY_PROFILE_UPDATED_EVENT,
  COMPANY_REGISTERED_EVENT,
  DUPLICATE_INITIAL_COMPANY_EVENT,
  type CompanyRegisteredPayload,
  type EventBus,
} from '~/services/events/event-bus'
import type { MembershipService } from '~/services/membership/membership.service'
import type { AuthUser } from '~/types/auth'
import type { Company, CreateCompanyInput, UpdateCompanyInput } from '~/types/company'
import type { TenantContext } from '~/types/tenant'
import { TenantError } from '~/lib/tenant/tenant.errors'

const MAX_SLUG_ATTEMPTS = 20

export class CompanyService {
  private readonly companyRepository: CompanyRepository
  private readonly membershipService: MembershipService
  private readonly tenantAuthorization: TenantAuthorizationService
  private readonly eventBus: EventBus
  private readonly auditService: AuditService

  constructor(
    companyRepository: CompanyRepository,
    membershipService: MembershipService,
    tenantAuthorization: TenantAuthorizationService,
    eventBus: EventBus,
    auditService: AuditService,
  ) {
    this.companyRepository = companyRepository
    this.membershipService = membershipService
    this.tenantAuthorization = tenantAuthorization
    this.eventBus = eventBus
    this.auditService = auditService
  }

  async createInitialCompany(authUser: AuthUser, input: CreateCompanyInput): Promise<Company> {
    const appUser = await this.membershipService.ensureAppUser(authUser)
    const existingMembership = await this.membershipService.findMembershipByUserId(appUser.id)

    if (existingMembership) {
      this.emitSecurityEvent(DUPLICATE_INITIAL_COMPANY_EVENT, {
        userId: appUser.id,
        authUserId: authUser.id,
      })
      throw new CompanyError('COMPANY_ALREADY_EXISTS')
    }

    const slug = await this.generateUniqueSlug(input.name)

    try {
      const company = await this.companyRepository.createCompanyWithOwner({
        ...input,
        slug,
        userId: appUser.id,
      })

      const payload: CompanyRegisteredPayload = {
        companyId: company.id,
        userId: appUser.id,
        companyName: company.name,
      }

      this.eventBus.emit(COMPANY_REGISTERED_EVENT, payload)
      this.auditService.append(COMPANY_REGISTERED_EVENT, payload)

      return company
    } catch (error) {
      if (error instanceof CompanyError && error.code === 'COMPANY_ALREADY_EXISTS') {
        this.emitSecurityEvent(DUPLICATE_INITIAL_COMPANY_EVENT, {
          userId: appUser.id,
          authUserId: authUser.id,
        })
      }
      throw error
    }
  }

  async getCurrentCompany(tenant: TenantContext | null): Promise<Company | null> {
    if (!tenant) {
      return null
    }

    this.tenantAuthorization.require(tenant, 'company:read')
    return this.companyRepository.findForTenant(tenant)
  }

  async updateCurrentCompany(tenant: TenantContext, input: UpdateCompanyInput): Promise<Company> {
    this.tenantAuthorization.require(tenant, 'company:update')

    const company = await this.companyRepository.findForTenant(tenant)
    if (!company) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }

    const updateInput: UpdateCompanyInput = { ...input }

    if (company.onboardingStatus === 'PENDING') {
      updateInput.onboardingStatus = 'COMPLETE'
    }

    const updated = await this.companyRepository.updateForTenant(tenant, updateInput)

    this.eventBus.emit(COMPANY_PROFILE_UPDATED_EVENT, {
      companyId: tenant.companyId,
      userId: tenant.userId,
    })
    this.auditService.append(COMPANY_PROFILE_UPDATED_EVENT, {
      companyId: tenant.companyId,
      userId: tenant.userId,
    })

    return updated
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    const baseSlug = slugifyCompanyName(name)

    for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt += 1) {
      const candidate = attempt === 0 ? baseSlug : `${baseSlug}-${attempt + 1}`
      const exists = await this.companyRepository.slugExists(candidate)
      if (!exists) {
        return candidate
      }
    }

    throw new CompanyError('COMPANY_SLUG_UNAVAILABLE')
  }

  private emitSecurityEvent(event: string, payload: Record<string, unknown>): void {
    this.eventBus.emit(event, payload)
    this.auditService.append(event, payload)
  }
}
