import type { CompanyPort } from '~/lib/company/company.port'
import type { CreateCompanyInput, Company, UpdateCompanyInput } from '~/types/company'
import type { TenantContext } from '~/types/tenant'
import { TenantError } from '~/lib/tenant/tenant.errors'

export class CompanyRepository {
  private readonly companyPort: CompanyPort

  constructor(companyPort: CompanyPort) {
    this.companyPort = companyPort
  }

  findForTenant(tenant: TenantContext): Promise<Company | null> {
    return this.companyPort.findByIdForCompany(tenant.companyId)
  }

  slugExists(slug: string): Promise<boolean> {
    return this.companyPort.slugExists(slug)
  }

  createCompanyWithOwner(
    input: CreateCompanyInput & { slug: string; userId: string },
  ): Promise<Company> {
    return this.companyPort.createCompanyWithOwner(input)
  }

  async updateForTenant(tenant: TenantContext, input: UpdateCompanyInput): Promise<Company> {
    const updated = await this.companyPort.updateCompanyForTenant(tenant.companyId, input)
    if (!updated) {
      throw new TenantError('TENANT_RESOURCE_NOT_FOUND')
    }
    return updated
  }
}
