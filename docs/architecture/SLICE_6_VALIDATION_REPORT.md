# Sprint 2 — Slice 6 Validation Report

**Project Management**

Version: 1.0  
Date: 2026-07-30  
Status: **Complete**

---

## Executive summary

Slice 6 delivers tenant-safe project management: domain model, status transitions, server-generated references, Prisma persistence, API, Dutch UI, customer integration, search/filter/pagination, archive/restore, tests, and documentation. Vertical demo flow passes E2E.

---

## Acceptance criteria

| Criterion | Status |
| --------- | ------ |
| Project domain with full field set | ✅ |
| Status transition matrix (centralized) | ✅ |
| Server reference generation (PRJ-YYYY-NNNNNN) | ✅ |
| Customer relationship + immutable customerId | ✅ |
| Tenant-scoped ProjectRepository | ✅ |
| project:* permissions | ✅ |
| API routes + customer projects endpoint | ✅ |
| UI pages + customer detail section | ✅ |
| Archive/restore (status preserved) | ✅ |
| Tests + E2E vertical flow | ✅ |
| ADR 003 reference numbering | ✅ |

---

## Status transition matrix

| From | Allowed to |
| ---- | ---------- |
| DRAFT | INTAKE, CANCELLED |
| INTAKE | INSPECTION_PENDING, DRAFT, CANCELLED |
| INSPECTION_PENDING | READY_FOR_ESTIMATE, INTAKE, CANCELLED |
| READY_FOR_ESTIMATE | QUOTED, INSPECTION_PENDING, CANCELLED |
| QUOTED | WON, LOST, READY_FOR_ESTIMATE, CANCELLED |
| WON | COMPLETED, CANCELLED |
| LOST | *(terminal)* |
| COMPLETED | *(terminal)* |
| CANCELLED | DRAFT |

ESTIMATOR may only set pre-sales statuses (DRAFT through QUOTED).

---

## Reference numbering

- Format: `PRJ-2026-000001`
- Allocated via `project_reference_counters (companyId, year)` with atomic increment
- Resets yearly per company
- See `docs/adr/003-project-reference-numbering.md`

---

## Permission matrix

| Role | read | create | update | change_status | archive | restore |
| ---- | ---- | ------ | ------ | ------------- | ------- | ------- |
| OWNER | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ADMIN | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ESTIMATOR | ✅ | ✅ | ✅ | pre-sales only | ❌ | ❌ |
| FIELD | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

---

## Security attack results

| Attack | Result |
| ------ | ------ |
| Forged companyId | Ignored |
| Cross-tenant customerId on create | 404 |
| Archived customer on create | 409 PROJECT_CUSTOMER_ARCHIVED |
| Guessed project ID | 404 |
| Reference injection | Rejected (forbidden field) |
| Mass assignment status/reference | Validation error |
| Illegal status transition | 409 PROJECT_STATUS_TRANSITION_INVALID |
| FIELD create/update API | 403 |
| Oversized search | Validation error |
| Script in text fields | Control chars rejected; UI escapes |

---

## Test and quality gate

| Command | Result |
| ------- | ------ |
| pnpm db:migrate:deploy | ✅ |
| pnpm db:seed | ✅ |
| pnpm lint | ✅ |
| pnpm test | ✅ 185 passed |
| pnpm build | ✅ |
| pnpm test:e2e | ✅ 35 passed, 1 skipped |

---

## Known limitations

- No inspections, photos, estimates, quotations
- No project duplication or hard delete
- No employee assignment or calendar
- ESTIMATOR cannot archive/restore or set WON/LOST/COMPLETED
- E2E uses in-memory store when `E2E_AUTH_MOCK=true`
- Playwright preview runs on port 3002 to avoid dev server conflict

---

## Self-review

1. customerId immutable after creation — enforced by forbidden update fields
2. Site address copied as snapshot; `useCustomerAddress` on create only
3. Archive does not change status
4. Customer `onDelete: Restrict` preserved for future safety
