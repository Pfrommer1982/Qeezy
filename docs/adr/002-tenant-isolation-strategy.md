# ADR 002: Tenant isolation strategy (Prisma + Supabase)

Status: Accepted  
Date: 2026-07-30  
Slice: Sprint 2 — Slice 4

## Context

Qeezy uses Prisma over a PostgreSQL connection string (`DATABASE_URL`) against Supabase. Slice 4 requires tenant isolation for all company-owned data.

PostgreSQL Row Level Security (RLS) only protects queries executed by roles subject to policies. Prisma migrations, seeds, and typical Supabase direct connections often use a privileged role that bypasses RLS (`BYPASSRLS` / table owner).

We investigated:

| Connection | Typical role | RLS applies? |
| -------- | ------------ | ------------ |
| Prisma runtime (`DATABASE_URL`) | Direct URI user (often `postgres`) | **No** — superuser/table owner bypass |
| Prisma migrate / seed | Same privileged credentials | Must remain able to DDL/DML all rows |
| Supabase client (future) | `authenticated` with JWT claims | Yes — when policies exist |

Session-local tenant variables (e.g. `SET app.company_id`) are **not** used because they can be forged if ever exposed to client-controlled connections and are fragile with connection pooling unless every checkout sets the variable.

## Decision

**Strategy A — Application-layer tenant scoping now**, with defense in depth:

1. **`TenantContext`** — immutable, server-resolved per request from authenticated user + verified membership.
2. **`TenantAuthorizationService`** — centralized fail-closed permission checks (`company:*`, `tenant:data:*`).
3. **Tenant-scoped repositories** — every tenant-owned query includes `companyId` from `TenantContext`; no unscoped `findUnique({ id })`.
4. **Composite indexes** — `(company_id, id)` on tenant tables for scoped lookups.

RLS is **deferred** until:

- runtime uses a non-bypass role, and
- integration tests prove policies apply to Prisma traffic, and
- migrations/seeds use separate credentials.

## Consequences

### Positive

- Isolation is enforced in code paths we control today.
- Repository contract is reusable for customers, projects, inspections, quotations.
- No risk of breaking migrations/seeds by enabling RLS on the migration role.

### Negative

- A repository bug that omits `companyId` would not be caught by PostgreSQL RLS today.
- Requires discipline + tests for every new tenant-owned table.

### Mitigations

- Slice 4 integration tests for cross-tenant repository behaviour.
- `app/services/repositories/README.md` + PR checklist for new models.
- Future ADR amendment when runtime RLS is proven.

## Current company resolution

Users may hold multiple memberships in the schema (`@@unique([companyId, userId])` only). Product currently assumes one company per user:

- `MembershipService.resolveActiveMembership()` returns the sole membership, or fails with `TENANT_AMBIGUOUS_MEMBERSHIP` when >1.
- Future multi-company switching will add an explicit active-company selector (cookie/header/session) before resolving context.

## Concurrent initial company creation

Duplicate onboarding under parallel requests is prevented by:

1. `pg_advisory_xact_lock(hashtext('company-create:' || userId))` inside the creation transaction.
2. Membership existence check inside the same transaction.
3. `@@unique([companyId, userId])` for duplicate pair prevention.

No global `UNIQUE(user_id)` on memberships — future multi-company memberships remain possible.

## Audit and rate-limit limitations

Process-local `AuditService` and in-memory rate limits are documented in `docs/infrastructure/AUTH_SECURITY.md` and `docs/infrastructure/TENANT_ISOLATION.md`. They do not provide cross-instance durability.
