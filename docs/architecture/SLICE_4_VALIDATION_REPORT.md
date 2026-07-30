# Sprint 2 — Slice 4 Validation Report

**Multi-tenancy and Membership Enforcement**

Version: 1.0  
Date: 2026-07-30  
Status: **Approved for Slice 5 gate**

---

## Executive summary

Slice 4 establishes the reusable multi-tenant security foundation. All company-scoped operations now flow through server-resolved `TenantContext`, centralized `TenantAuthorizationService` policy checks, and tenant-scoped repository methods. Application-layer isolation is enforced and tested; PostgreSQL RLS is documented as deferred (ADR 002) because the Prisma runtime connection typically bypasses RLS.

---

## Acceptance criteria

| Criterion | Status |
| --------- | ------ |
| Explicit immutable `TenantContext` (server-only) | ✅ |
| Tenant-aware repository contracts | ✅ |
| Membership resolution + role validation | ✅ |
| Central fail-closed authorization | ✅ |
| OWNER / ADMIN / FIELD (+ ESTIMATOR) matrix | ✅ |
| Company routes refactored | ✅ |
| Concurrent initial-company protection | ✅ |
| Cross-tenant isolation tests | ✅ |
| RLS investigation documented | ✅ |
| Security audit events (process-local) | ✅ |
| Quality gate | ✅ |

---

## Tenant-context design

- **Type:** `app/types/tenant.ts` — frozen object with `authUserId`, `userId`, `companyId`, `membershipId`, `role`
- **Resolver:** `server/utils/tenant-context.ts` → `resolveTenantContext(event)` / `requireTenantContext(event)`
- **Caching:** `event.context.tenant` (per-request, SSR-safe)
- **Middleware:** `server/middleware/tenant.ts` (skips public, auth, onboarding POST, E2E mock)

---

## Membership and authorization matrix

See `docs/infrastructure/TENANT_ISOLATION.md`.

- **OWNER / ADMIN:** full company + tenant data permissions (ADMIN same as OWNER for Slice 4 scope)
- **ESTIMATOR:** read + create/update tenant data; no company update or delete
- **FIELD:** read-only (`company:read`, `tenant:data:read`)

---

## Repository isolation strategy

- `CompanyRepository.findForTenant(tenant)` / `updateForTenant(tenant, input)`
- Adapters include `companyId` from trusted context
- Cross-tenant miss → `TENANT_RESOURCE_NOT_FOUND` (HTTP 404)
- Guidance: `app/services/repositories/README.md`

---

## RLS / database-role findings

**Strategy A (accepted):** application-layer scoping.

Prisma uses `DATABASE_URL` direct connection (typically privileged Supabase role). RLS does **not** protect Prisma runtime queries today. Composite indexes added on `(company_id, id)` for future tenant lookups.

See `docs/adr/002-tenant-isolation-strategy.md`.

---

## Concurrency solution

`pg_advisory_xact_lock(hashtext('company-create:' || userId))` inside `createCompanyWithOwner` transaction, plus in-transaction membership check and `@@unique([companyId, userId])`.

---

## Security attack scenarios

| Attack | Result |
| ------ | ------ |
| Forged `companyId` in body/query | Ignored — not read by routes |
| Guessed company slug | No authorization effect |
| Guessed entity UUID | Scoped query returns null → 404 |
| Role in request payload | Ignored — role from DB membership |
| Direct API without auth | 401 |
| FIELD PATCH company | 403 `TENANT_PERMISSION_DENIED` |
| Duplicate concurrent onboarding | One company; second → 409 |
| Unknown permission | Denied |
| Malformed tenant role | `TENANT_ROLE_UNSUPPORTED` / deny |
| Parallel SSR requests | Isolated `event.context.tenant` per request |

---

## Test results

| Command | Result |
| ------- | ------ |
| `pnpm lint` | ✅ Pass |
| `pnpm test` | ✅ 144 passed |
| `pnpm build` | ✅ Pass |
| `pnpm test:e2e` | ✅ 31 passed (1 pre-existing skip) |
| `pnpm db:migrate:deploy` | ✅ Applied `20260730180000_tenant_scoped_indexes` |
| `pnpm db:seed` | ✅ Pass |

Slice 4 test files: `tests/unit/types/tenant.spec.ts`, `tests/unit/services/authorization/tenant-authorization.spec.ts`, `tests/integration/tenant/*` — **no skipped tests in Slice 4 suite**.

---

## Known limitations

1. **No runtime RLS** for Prisma traffic (documented, ADR 002)
2. **Process-local audit** and rate limits — not durable across instances
3. **Multi-company:** >1 membership fails with `TENANT_AMBIGUOUS_MEMBERSHIP` until selector built
4. **E2E mock** bypasses tenant middleware to avoid DB coupling in Playwright runs

---

## Self-review findings

1. `AuthorizationService` company permission methods removed — tenant permissions exclusively in `TenantAuthorizationService` (session auth unchanged)
2. Company entity scopes by `tenant.companyId === company.id` (company row IS the tenant root)
3. Future Customer/Project repositories must follow same contract before Slice 5+ features

---

## Deferred to later slices

- Invitations, team UI, ownership transfer
- Multi-company switching UI
- Persistent audit log
- Runtime PostgreSQL RLS with separate DB roles

**Slice 5 not started.**
