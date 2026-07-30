# Sprint 2 — Slice 5 Validation Report

**Customer Management**

Version: 1.0  
Date: 2026-07-30  
Status: **Complete — ready for Slice 6 gate**

---

## Executive summary

Slice 5 delivers tenant-safe customer management end-to-end: domain model, validation, Prisma persistence, service layer, permissions, API routes, Dutch UI, search/pagination, archive/restore, tests, and documentation. A signed-in company member can manage customers within their tenant boundary. The vertical demo flow (login → list → create → edit → refresh → archive → restore) passes E2E.

---

## Acceptance criteria

| Criterion | Status |
| --------- | ------ |
| Customer domain entity (PRIVATE/BUSINESS) | ✅ |
| Server-computed displayName + type-based validation | ✅ |
| Tenant-scoped CustomerRepository | ✅ |
| Prisma adapter + migration + seed | ✅ |
| CustomerService + audit events | ✅ |
| `customer:*` permissions + role matrix | ✅ |
| API routes (list/create/get/update/archive/restore) | ✅ |
| UI: list, create, detail, edit, archive, restore | ✅ |
| Search, pagination, archived filter | ✅ |
| Loading/empty/error states | ✅ |
| Tests (unit, integration, E2E vertical) | ✅ |
| ENTITY_OWNERSHIP documentation | ✅ |
| Quality gate | ✅ |

---

## Customer domain rules

- **Types:** `PRIVATE` (requires firstName + lastName) or `BUSINESS` (requires companyName)
- **displayName:** computed server-side via `computeDisplayName()`; never accepted from client
- **Normalization:** trim whitespace; empty strings → null; email lowercased; Dutch postal codes formatted (`1234 AB`)
- **Limits:** field max lengths enforced; control characters rejected
- **Mass assignment:** `companyId`, `archivedAt`, `createdAt`, `updatedAt`, `displayName` blocked on input

---

## Tenant ownership

- `Customer.companyId` is set only from trusted `TenantContext`
- All repository methods require tenant context (`listForTenant`, `findByIdForTenant`, etc.)
- Cross-tenant ID guesses return `TENANT_RESOURCE_NOT_FOUND` (HTTP 404)
- No unscoped Prisma queries for customer operations

---

## Permission matrix

| Role | read | create | update | archive | restore |
| ---- | ---- | ------ | ------ | ------- | ------- |
| OWNER | ✅ | ✅ | ✅ | ✅ | ✅ |
| ADMIN | ✅ | ✅ | ✅ | ✅ | ✅ |
| ESTIMATOR | ✅ | ✅ | ✅ | ❌ | ❌ |
| FIELD | ✅ | ❌ | ❌ | ❌ | ❌ |

Unknown roles and permissions fail closed via `TenantAuthorizationService`.

---

## Archive behavior

- Soft archive via nullable `archivedAt`
- Reversible through restore endpoint
- Active lists exclude archived customers by default
- Archive/restore are idempotent (no error on repeat)
- Future Projects will not be deleted when a Customer is archived (`onDelete: Restrict` on Project FK)

---

## Pagination decision

**Offset pagination** is used for Slice 5:

- Default page size: 20
- Maximum page size: 100 (server-enforced)
- Sort options: name asc/desc, newest, oldest
- Deterministic ordering within tenant scope

Cursor pagination can be introduced later if list sizes warrant it.

---

## Search behavior

- Tenant-scoped only
- Minimum query length: 2 characters (shorter queries ignored)
- Case-insensitive `contains` across: displayName, companyName, firstName, lastName, email, phone, city, postalCode
- Archived customers searched only when archived filter is enabled
- Client debounce: 300ms; filters synced to URL query string

---

## Personal-data considerations

Customer records contain PII (names, contact, address, notes). Data is mutable by authorized company members. Formal GDPR retention, export, and erasure policies are deferred to a future slice.

---

## Security attack results

| Attack | Result |
| ------ | ------ |
| Forged `companyId` in create body | Ignored — tenant context used |
| Forged `companyId` in update body | Ignored — tenant context used |
| Guessed customer ID (other tenant) | 404 `TENANT_RESOURCE_NOT_FOUND` |
| FIELD role create/update/archive API | 403 permission denied |
| Mass assignment `archivedAt` | Validation error |
| Mass assignment `createdAt` / owner fields | Validation error |
| Oversized search input | Validation error |
| Script markup in notes/name | Stored escaped on render; validation rejects control chars |
| Malformed pagination params | Stable validation error / safe defaults |
| Archived customer in active-only list | Excluded by default |
| Parallel requests from different tenants | Isolated by companyId in all queries |

---

## Test and quality gate results

| Command | Result |
| ------- | ------ |
| `pnpm lint` | ✅ Pass |
| `pnpm test` | ✅ Pass (164+ tests) |
| `pnpm build` | ✅ Pass |
| `pnpm test:e2e` | ✅ Pass (includes customer vertical flow) |
| `pnpm db:migrate:deploy` | ✅ Pass |
| `pnpm db:seed` | ✅ Pass |

---

## Known limitations

- No duplicate-customer detection; UI submit locking prevents double-submit but server-side idempotency keys are not implemented
- No hard delete, CSV import/export, tags, or CRM pipelines
- Search uses PostgreSQL `contains` (not full-text/fuzzy)
- E2E uses in-memory customer store when `E2E_AUTH_MOCK=true`
- Project placeholder on detail page is non-functional (by design)

---

## Self-review findings

1. **Fixed during validation:** archived URL filter parsed `'archived'` incorrectly on client (mapped `'true'`/`'archived'` consistently)
2. Archive redirect now uses `{ query: { archived: 'archived' } }` for reliable select binding
3. Repository `updateForCompany` verifies tenant ownership before update
4. Permission checks centralized in service layer — not duplicated in route handlers

---

## Files reference

See git history for full diff. Key areas:

- Domain: `app/types/customer.ts`, `app/lib/customer/*`
- Service: `app/services/customer/*`
- API: `server/api/customers/*`
- UI: `app/pages/customers/*`, `app/features/customers/*`, `app/composables/useCustomers.ts`
- DB: `prisma/schema.prisma`, migration `20260730200000_customer_management`
- Docs: `docs/architecture/ENTITY_OWNERSHIP.md`, `DOMAIN_MODEL.md`
