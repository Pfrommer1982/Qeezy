# Tenant-scoped repositories

Every repository for company-owned data must:

1. Accept `TenantContext` as the first argument for reads, updates, and deletes.
2. Include `companyId: tenant.companyId` in every Prisma `where` clause.
3. Never call `findUnique({ where: { id } })` without `companyId` for tenant-owned rows.
4. Return `null` (mapped to `TENANT_RESOURCE_NOT_FOUND`) when a row exists in another tenant.

Company onboarding uses dedicated unscoped methods (`createCompanyWithOwner`) that run only before membership exists.

### Customer example

```typescript
// app/services/customer/customer.repository.ts
async findByIdForTenant(tenant: TenantContext, customerId: string) {
  return this.port.findByIdForCompany(tenant.companyId, customerId)
}
```

Every list/create/update/archive/restore method follows the same `ForTenant` / `ForCompany` pattern.

### Project example

```typescript
// app/services/project/project.repository.ts
async findByIdForTenant(tenant: TenantContext, projectId: string) {
  return this.port.findByIdForCompany(tenant.companyId, projectId)
}
```

See `docs/infrastructure/TENANT_ISOLATION.md`.
