# Tenant isolation

Sprint 2 Slice 4 — multi-tenancy and membership enforcement.

---

## Tenant boundary

**Company** is the tenant boundary. All company-owned rows include `company_id`.

Never trust client-supplied:

- `companyId` in body, query, route, or hidden fields
- Company slug as authorization proof
- Membership role from request payloads

---

## TenantContext lifecycle

1. `server/middleware/auth.ts` resolves the authenticated user.
2. `server/middleware/tenant.ts` calls `resolveTenantContext(event)` for protected API routes.
3. `MembershipService.resolveTenantContext()` loads the app user, resolves active membership, validates role.
4. Result is cached on `event.context.tenant` for the request (SSR-safe, no global mutable state).
5. Application services receive `TenantContext` and pass it to repositories.

Creation of the **first** company (`POST /api/companies`) is allowed without membership. All other tenant-owned operations require context.

### Active company selection (today)

| Scenario | Behaviour |
| -------- | --------- |
| 0 memberships | `tenant = null` — onboarding allowed |
| 1 membership | That membership becomes active company |
| >1 memberships | `TENANT_AMBIGUOUS_MEMBERSHIP` — fail closed until selector exists |

Future multi-company switching: persist explicit active `companyId` server-side (cookie/session) and resolve membership for that company only.

---

## Membership roles and permissions

Central service: `TenantAuthorizationService` (`app/services/authorization/`).

| Permission | OWNER | ADMIN | ESTIMATOR | FIELD |
| ---------- | ----- | ----- | --------- | ----- |
| `company:read` | ✓ | ✓ | ✓ | ✓ |
| `company:update` | ✓ | ✓ | — | — |
| `customer:read` | ✓ | ✓ | ✓ | ✓ |
| `customer:create` | ✓ | ✓ | ✓ | — |
| `customer:update` | ✓ | ✓ | ✓ | — |
| `customer:archive` | ✓ | ✓ | — | — |
| `customer:restore` | ✓ | ✓ | — | — |
| `tenant:data:read` | ✓ | ✓ | ✓ | ✓ |
| `tenant:data:create` | ✓ | ✓ | ✓ | — |
| `tenant:data:update` | ✓ | ✓ | ✓ | — |
| `tenant:data:delete` | ✓ | ✓ | — | — |

Unknown roles and unsupported permissions **deny**. Missing context **denies**.

Auth session concerns (login, refresh, recovery) remain in `AuthorizationService` — not tenant permissions.

---

## Repository scoping rules

See `app/services/repositories/README.md`.

```typescript
repository.findForTenant(tenant, id)
repository.listForTenant(tenant, filters)
repository.createForTenant(tenant, input)
repository.updateForTenant(tenant, id, input)
```

Every `where` clause for tenant-owned entities must include `companyId: tenant.companyId`.

Cross-tenant misses return `TENANT_RESOURCE_NOT_FOUND` (HTTP 404) — not 403 — to avoid leaking existence.

---

## Database-level isolation

**Current:** application-layer scoping only. See [ADR 002](../adr/002-tenant-isolation-strategy.md).

Prisma runtime via `DATABASE_URL` typically uses a role that bypasses PostgreSQL RLS. RLS is not claimed as enforced until proven by integration tests with a restricted runtime role.

Composite indexes `(company_id, id)` exist on `customers` and `projects` for scoped lookups.

---

## Security audit events (process-local)

Emitted via `EventBus` + `AuditService` (in-memory):

| Event | When |
| ----- | ---- |
| `TenantContextResolutionFailed` | Membership/role resolution failure |
| `AuthorizationDenied` | Policy check failed |
| `CompanyProfileUpdated` | Successful profile update |
| `DuplicateInitialCompanyAttempt` | Blocked second onboarding |

Never log tokens, cookies, passwords, or full sensitive payloads.

---

## Deferred

- Invitations and team management UI
- Multi-company switching UI
- Persistent audit log storage
- Runtime PostgreSQL RLS with separate migration credentials
