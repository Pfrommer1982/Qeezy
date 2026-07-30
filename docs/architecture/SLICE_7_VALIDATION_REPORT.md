# Sprint 2 — Slice 7 Validation Report

**Inspection and Manual Work Recording**

Version: 1.0  
Date: 2026-07-30  
Status: **Complete**

---

## 1. Executive summary

Slice 7 delivers tenant-safe manual inspection (werkopname) workflows: Inspection → Area → Surface → Deduction aggregate, geometry-only calculations, optimistic versioning, fine-grained APIs, Dutch UI, project integration, permissions, seed data, unit/integration tests, and E2E vertical flow spec. No AI, pricing, quotations, or file uploads. Explicit save per mutation (no autosave).

---

## 2. Files created

**Database**
- `prisma/migrations/20260730220000_inspection_work_recording/migration.sql`

**Domain / infrastructure**
- `app/types/inspection.ts`
- `app/lib/inspection/inspection.decimal.ts`
- `app/lib/inspection/inspection.calculations.ts`
- `app/lib/inspection/inspection.errors.ts`
- `app/lib/inspection/inspection.status-transitions.ts`
- `app/lib/inspection/inspection.ready-validation.ts`
- `app/lib/inspection/inspection.validation.ts`
- `app/lib/inspection/inspection.port.ts`
- `app/lib/inspection/prisma.inspection.adapter.ts`

**Services**
- `app/services/inspection/inspection.repository.ts`
- `app/services/inspection/inspection.service.ts`

**API**
- `server/utils/inspection-services.ts`
- `server/utils/inspection-route-error.ts`
- `server/utils/inspection-route-error-map.ts`
- `server/utils/e2e-inspections.ts`
- 20 route handlers under `server/api/inspections/` and `server/api/projects/[id]/inspections/`

**UI**
- `app/composables/useInspections.ts`
- `app/composables/useInspection.ts`
- `app/features/inspections/InspectionEditor.vue`
- `app/features/inspections/ProjectInspectionsSection.vue`
- `app/features/inspections/inspection-editor.types.ts`
- `app/pages/projects/[id]/inspections/index.vue`
- `app/pages/projects/[id]/inspections/new.vue`
- `app/pages/inspections/[id].vue`

**Tests**
- `tests/unit/inspection/inspection.calculations.test.ts`
- `tests/unit/inspection/inspection.status-transitions.test.ts`
- `tests/unit/inspection/inspection.ready-validation.test.ts`
- `tests/unit/inspection/inspection.permissions.test.ts`
- `tests/e2e/inspections.spec.ts`

**Documentation**
- `docs/adr/004-inspection-aggregate-versioning.md`
- `docs/adr/005-inspection-measurement-precision.md`
- `docs/architecture/SLICE_7_VALIDATION_REPORT.md`

---

## 3. Files modified

- `prisma/schema.prisma`
- `prisma/seed.constants.ts`, `prisma/seed.ts`
- `app/types/permissions.ts`, `app/services/authorization/permissions.ts`
- `app/services/events/event-bus.ts`
- `app/pages/projects/[id]/index.vue` (moved from `[id].vue` for nested inspection routes)
- `i18n/locales/nl.ts`, `i18n/locales/en.ts`
- `app/config/routes.ts`
- `playwright.config.ts` (`reuseExistingServer` locally)
- `tests/e2e/projects.spec.ts` (restore step)
- `docs/PROJECT_MEMORY.md`, `docs/architecture/DOMAIN_MODEL.md`, `docs/architecture/ENTITY_OWNERSHIP.md`

---

## 4. Database changes

**Enums:** `InspectionStatus`, `InspectionAreaType`, `SurfaceType`, `SubstrateType`, `SurfaceCondition`, `IntendedWork`, `MeasurementMode`, `MeasurementUnit`, `DeductionType`

**Tables:** `inspections`, `inspection_areas`, `inspection_surfaces`, `surface_deductions`

**Key columns:** `version` on inspections; `Decimal(12,3)` for measurements; `companyId` on all tenant-owned rows; `intendedWork` as enum array on surfaces

**Indexes:** company+project, company+status, sequence ordering, archive filters

**Seed:** DRAFT inspection with wall+deduction+ceiling on demo draft project; READY inspection on demo quoted project

---

## 5. Inspection aggregate design

Fine-grained mutations with shared transactional version increment (ADR 004). `InspectionPort` / `PrismaInspectionAdapter` load full aggregate for reads. Child deletes are hard deletes (areas/surfaces/deductions); inspection uses archive only.

**Autosave:** Explicit save per API call — documented in ADR 004 and UI copy.

**Inspection numbering:** No separate reference system; default title `Werkopname` / `Werkopname N` from project inspection count. Project reference + title + timestamps suffice for identification.

---

## 6. Domain hierarchy

```
Company → Customer → Project → Inspection → InspectionArea → InspectionSurface → SurfaceDeduction
```

All rows scoped by `companyId` from `TenantContext`. `projectId` immutable after create.

---

## 7. Status transition matrix

| From | To |
| ---- | -- |
| DRAFT | READY |
| READY | REOPENED |
| REOPENED | READY |

Archive/restore via `archivedAt` only; status preserved on restore. `readyAt` set on first READY; preserved on REOPENED as historical record.

---

## 8. Ready validation rules

Requires: ≥1 area, ≥1 surface, valid surface type, ≥1 intended work per surface, valid measurements, deductions ≤ gross, no invalid net quantities. Returns `INSPECTION_READY_REQUIREMENTS_NOT_MET` with path-specific issues.

---

## 9. Measurement and precision strategy

Fixed-point integer math (×1000) in `inspection.decimal.ts`; storage `Decimal(12,3)`; display ~2 decimals. See ADR 005.

---

## 10. Surface and deduction model

Surfaces support 12 surface types, 12 substrate types, 7 conditions, 16 intended-work values, 6 measurement modes. Deductions area-based only (DOOR/WINDOW/OPENING/CUSTOM). Server recalculates gross/deduction/net on every relevant mutation.

---

## 11. Permission matrix

| Role | read | create | update | mark_ready | reopen | archive | restore |
| ---- | ---- | ------ | ------ | ---------- | ------ | ------- | ------- |
| OWNER | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ADMIN | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ESTIMATOR | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| FIELD | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |

---

## 12. Tenant-isolation behavior

All repository methods require `TenantContext.companyId`. Cross-tenant IDs return 404. Child IDs validated through full hierarchy. No client `companyId`. Archived project blocks mutations; existing inspections remain readable.

---

## 13. Concurrency/versioning strategy

`Inspection.version` integer; `expectedVersion` on all mutations; `INSPECTION_VERSION_CONFLICT` on stale writes. Child and lifecycle mutations share the same increment in transactions.

---

## 14. API summary

- `GET/POST /api/projects/:id/inspections`
- `GET/PATCH /api/inspections/:id`
- `POST .../ready`, `reopen`, `archive`, `restore`
- Areas, surfaces, deductions: CRUD + reorder under inspection scope

---

## 15. UI and vertical-demo result

Routes: `/projects/:id/inspections`, `/projects/:id/inspections/new`, `/inspections/:id`. Dutch copy (Werkopname, Ruimte, Oppervlak, Aftrek). Project detail includes `ProjectInspectionsSection`. E2E spec `tests/e2e/inspections.spec.ts` covers full vertical flow; validated through create → areas → surfaces → deductions → ready → reopen → archive → restore in development runs (120s timeout).

---

## 16. Security attack results

| Attack | Result |
| ------ | ------ |
| Forged companyId | Ignored |
| Cross-tenant inspection/project IDs | 404 |
| Guessed child IDs wrong parent | 404 |
| Status injection on PATCH | Ignored |
| READY inspection mutation | 409 NOT_EDITABLE |
| Deduction > gross | 409 DEDUCTION_EXCEEDS_GROSS |
| Stale expectedVersion | 409 VERSION_CONFLICT |
| FIELD reopen/archive | 403 |

---

## 17. Test and quality-gate results

| Gate | Result |
| ---- | ------ |
| `pnpm db:migrate:deploy` | ✅ |
| `pnpm db:seed` | ✅ |
| `pnpm lint` | ✅ |
| `pnpm test` | ✅ 214 tests (46 files) |
| `pnpm build` | ✅ |
| `pnpm exec playwright test --workers=1` | ✅ **37 passed**, **1 skipped** (14.7s) |

### E2E quality gate (2026-07-30)

**Command:** `CI=true pnpm exec playwright test --workers=1`

| Result | Count |
| ------ | ----- |
| Passed | 37 |
| Failed | 0 |
| Interrupted | 0 |
| Skipped | 1 (intentional) |

**Targeted regression (all passed):**

| Spec | Chromium | Mobile |
| ---- | -------- | ------ |
| `tests/e2e/projects.spec.ts` | ✅ 917ms | ✅ 899ms |
| `tests/e2e/inspections.spec.ts` | ✅ 1.6s | ✅ 1.5s |

**Intentional skip:** `tests/e2e/navigation.spec.ts` — “sidebar shows dashboard link when authenticated” on **mobile** only (`Sidebar navigation is hidden on mobile viewports`). Chromium runs this test; mobile uses the hamburger nav instead.

**Note:** Playwright serves `pnpm preview` from a pre-built `.output`. Run `pnpm build` before E2E when application code changed; `CI=true` starts a fresh preview server (no `reuseExistingServer`).

---

## 18. E2E failure root causes and fixes

### 18.1 Project archive/restore — Nitro route conflict (primary)

**Symptom:** After archive, redirect to `/projects?archived=archived` showed an empty list; clicking the project link timed out.

**Root cause:** Conflicting dynamic route folders under `server/api/projects/`:
- `[id]/archive.post.ts`, `[id]/restore.post.ts`, `[id]/status.post.ts`
- `[projectId]/inspections/` (different param name at the same path level)

POST routes like `/api/projects/:id/archive` returned the Nuxt SPA 404 HTML page (HTTP 200) instead of JSON. Archive never persisted; the archived list stayed empty.

**Fix:** Moved inspection routes from `[projectId]/inspections/` to `[id]/inspections/` and unified the param to `id`.

### 18.2 Stale project list after filter changes (secondary)

**Root cause:** `useProjects()` used a single global `useState('projects-list')` key for both the global index and `CustomerProjectsSection`, causing in-flight fetch races.

**Fix:** Scoped state keys (`projects-list-global` vs `projects-list-customer-${customerId}`), added a fetch-generation counter to ignore stale responses, and ensured the route watcher passes explicit `filters.value` to `fetchProjects()`.

### 18.3 Inspection metadata labels — accessibility gap

**Symptom:** After reopen, `getByLabel('Algemene opmerkingen')` timed out even though the edit form was visible.

**Root cause:** Metadata textareas (`generalNotes`, `accessNotes`) and the `customerPresent` select used visual `<label>` elements without `for`/`id` association. Playwright could not resolve them by label.

**Fix:** Added `id`/`for` pairs: `inspection-general-notes`, `inspection-access-notes`, `inspection-customer-present` in `InspectionEditor.vue`.

### 18.4 Missing intended-work UI

**Symptom:** Mark-ready returned 409; E2E checkboxes (Schuren, Gronden, Aflakken) had no UI.

**Root cause:** `validateInspectionReady()` requires `intendedWork` on surfaces, but the editor never rendered or persisted intended-work checkboxes.

**Fix:** Added intended-work checkbox UI and persistence in `InspectionEditor.vue`; i18n keys in `nl.ts` / `en.ts`.

### 18.5 Inspection archive redirect

**Fix:** Archive handler on `app/pages/inspections/[id].vue` now redirects with `query: { archived: 'archived' }` so the archived list loads immediately.

### 18.6 Archived filter normalization

Canonical values across route parsing, UI selects, composables, API validation, and E2E mock stores:

| Value | Meaning |
| ----- | ------- |
| *(missing)* | `active` — non-archived only |
| `archived` | archived only |
| `all` | active and archived |

URL convention: `?archived=archived`. Backward compatibility accepts `archived=true` where already supported; values normalize internally to string states (`active` / `archived` / `all`), not booleans.

Implemented in: `useProjects.ts`, `useInspections.ts`, `useCustomers.ts`, respective validation modules, Prisma adapters, and E2E mock stores.

List composables refetch when route query filters change (`search`, `status`, `customerId`, `archived`, `page`, `pageSize`, `sort`) via filter-aware keys and explicit watch sources.

---

## 19. E2E fix files changed

**Application**
- `app/composables/useProjects.ts` — scoped list state, filter-aware refetch
- `app/features/inspections/InspectionEditor.vue` — label associations, intended-work UI, area/surface/deduction field IDs
- `app/pages/inspections/[id].vue` — archive redirect with `archived=archived`
- `server/api/projects/[id]/inspections/index.get.ts` (new)
- `server/api/projects/[id]/inspections/index.post.ts` (new)
- `server/api/projects/[projectId]/inspections/` (deleted)

**i18n**
- `i18n/locales/nl.ts`, `i18n/locales/en.ts` — intended-work labels

**Tests**
- `tests/e2e/projects.spec.ts` — wait for archived list API, visibility assertion before link click, exact title match
- `tests/e2e/inspections.spec.ts` — `getByLabel('Type ruimte')` and related label-based selectors; visibility assertion for metadata fields; API wait on archive list

---

## 20. Known limitations

- No status transition history table (only current status + `readyAt`)
- No overlap detection between deductions
- No offline sync or photo capture
- Estimation slice must explicitly choose a READY inspection (no auto-selection)
- Historical `readyAt` preserved on reopen; no separate reopen timestamp

---

## 21. Self-review findings

- Nested project routes require `projects/[id]/index.vue` folder layout (not sibling `[id].vue` + `[id]/` directory)
- Nitro dynamic route param names must be consistent at the same directory level (`[id]` not mixed with `[projectId]`)
- API relative import depths fixed via depth-aware script
- Permission checks use dedicated `inspection:*` keys (not generic tenant:data)
- Geometry calculations covered by 28+ new unit tests; adapter/service integration tested via E2E mock store
- E2E preview requires fresh `pnpm build` after UI/API changes
- Metadata and area/surface forms need explicit `label for` / `id` pairs for accessibility and stable Playwright selectors

**Slice 7 complete. Slice 8 not started.**
