# Sprint 2 — Implementation Plan ( Sprint 2B )

Version: 1.1  
Last Updated: 2026-07-30  
Status: **Approved** — Slice 1 complete, Slice 2 next  
Depends on: [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md) v1.1, [SPRINT_2_PRODUCT_DESIGN.md](../product/SPRINT_2_PRODUCT_DESIGN.md), [UBIQUITOUS_LANGUAGE.md](./UBIQUITOUS_LANGUAGE.md)

---

## Document purpose

This plan breaks Sprint 2 into **vertical slices** — each slice delivers working, testable software that can be reviewed and merged independently.

It defines **what to build, in what order, and how to verify it**. It does **not** contain code, schemas, or API signatures.

**Sprint 2B approved** with adjustments in v1.1 ( Slice 1 infrastructure-only; seed strategy from start ). Implementation proceeds slice by slice.

---

## Slicing principles

| Principle                        | Application                                                                                               |
| -------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **Vertical, not horizontal**     | Each slice spans UI → API → service → persistence where needed — never " all repositories first "         |
| **Working software every merge** | After every slice, the app runs locally and CI passes                                                     |
| **No unfinished infrastructure** | Do not merge adapter stubs without a consuming feature; do not merge tables without a service using them  |
| **Minimize future refactoring**  | Tenant context, repository interfaces, Origin field, and Calculation/Pricing separation established early |
| **Product language**             | Use Ubiquitous Language terms in services and types ( Quotation not Quote, SiteArea not Area in code )    |
| **Solo mode**                    | Team/invite UI hidden until second user exists ( product critique )                                       |

---

## Current state ( Sprint 1.5 )

| Exists                                 | Missing                       |
| -------------------------------------- | ----------------------------- |
| Nuxt 4 shell, layouts, UI components   | Database, Prisma, Supabase    |
| Login page ( static )                  | Real authentication           |
| Dashboard placeholder                  | Real data                     |
| i18n ( nl/en ), CI, Vitest, Playwright | Domain services, lib adapters |
| Layer rules in PROJECT_MEMORY          | API routes, repositories      |

---

## Slice dependency overview

```mermaid
flowchart TD
  S1[Slice 1: Supabase + Prisma foundation]
  S2[Slice 2: Authentication]
  S3[Slice 3: Company + Membership]
  S4[Slice 4: Multi-tenancy enforcement]
  S5[Slice 5: Owner onboarding]
  S6[Slice 6: Customers]
  S7[Slice 7: Projects + dashboard]
  S8[Slice 8: Company settings + rate defaults]
  S9[Slice 9: Inspection + SiteAreas]
  S10[Slice 10: Storage + photo upload]
  S11[Slice 11: Offline photo queue]
  S12[Slice 12: Vision pipeline]
  S13[Slice 13: Observations + Estimates + review UI]
  S14[Slice 14: Confirmation + Measurements]
  S15[Slice 15: CalculationService quantities]
  S16[Slice 16: PricingEngine]
  S17[Slice 17: Quotation draft + templates]
  S18[Slice 18: Approval + PDF + QuotationVersion]
  S19[Slice 19: Pipeline status + copy project + revisions]
  S20[Slice 20: Roles, audit, golden-path E2E]

  S1 --> S2 --> S3 --> S4 --> S5
  S5 --> S6 --> S7
  S5 --> S8
  S7 --> S9 --> S10 --> S11
  S10 --> S12 --> S13 --> S14
  S14 --> S15 --> S16 --> S17 --> S18
  S7 --> S19
  S18 --> S19
  S4 --> S20
  S18 --> S20
```

---

## Slice summary

| #   | Name                             | Delivers                                          | Est. size |
| --- | -------------------------------- | ------------------------------------------------- | --------- |
| 1   | Supabase + Prisma foundation     | DB connection, migrations, health check, dev seed | S         |
| 2   | Authentication                   | Sign up, login, logout, protected routes          | M         |
| 3   | Company + Membership             | Tenant records, core services                     | M         |
| 4   | Multi-tenancy enforcement        | RLS, tenant context, AuthorizationService         | M         |
| 5   | Owner onboarding                 | Company setup wizard, seeded defaults             | M         |
| 6   | Customers                        | Customer + ContactPerson CRUD                     | M         |
| 7   | Projects + dashboard             | Project CRUD, real dashboard list                 | M         |
| 8   | Company settings + rate defaults | RateCard, templates seed, settings UI             | M         |
| 9   | Inspection + SiteAreas           | Inspection session, elevation/room grouping       | M         |
| 10  | Storage + photo upload           | R2 adapter, presigned upload, PhotoService        | L         |
| 11  | Offline photo queue              | IndexedDB capture, sync replay                    | L         |
| 12  | Vision pipeline                  | VisionPort, async jobs, provider-blind results    | L         |
| 13  | Observations + Estimates         | AI/human observations, detection review UI        | L         |
| 14  | Confirmation + Measurements      | Trust gate, Measurement creation                  | M         |
| 15  | CalculationService               | Quantity sections only                            | M         |
| 16  | PricingEngine                    | Commercial pricing, VAT, line totals              | M         |
| 17  | Quotation draft                  | Client addressee, assumptions, exclusions         | M         |
| 18  | Approval + PDF                   | Immutable version, server PDF                     | L         |
| 19  | Pipeline + revisions             | Status, copy project, quote versions              | M         |
| 20  | Roles, audit, golden-path E2E    | Field role, AuditService, full E2E                | M         |

**Size:** S = small ( 1–2 days ), M = medium ( 2–4 days ), L = large ( 4–6 days ) — indicative for solo developer.

---

## Cross-cutting foundations ( introduced progressively )

These are **not separate slices** — they appear when first needed:

| Concern                          | Introduced in                            | Rule                                                                       |
| -------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------- |
| **Repository interfaces**        | Slice 3 ( first repos )                  | Services never import Prisma client directly                               |
| **Development seed**             | Slice 1                                  | Idempotent demo Company, User, Customer, Project for dev + automated tests |
| **Domain events ( in-process )** | Slice 3 ( AuditService append )          | Expand per slice; outbox for Vision/PDF in Slices 12 & 18                  |
| **Origin field**                 | Slice 13 ( first business observations ) | Mandatory on all business data from first create                           |
| **Application facades**          | Slice 5, 9, 17                           | `CompanySetupWorkflow`, `InspectionWorkflow`, `QuotationWorkflow`          |
| **API error envelope**           | Slice 2                                  | Consistent Dutch user messages, English internal codes                     |
| **Decimal arithmetic**           | Slice 16                                 | No floats for money                                                        |

---

## Slice details

---

### Slice 1 — Supabase project + Prisma foundation ( infrastructure only )

#### Objective

Establish database infrastructure only: Supabase PostgreSQL, Prisma, connection client, initial migration, health check, and a **repeatable development seed**. No domain services, no repositories, no product UI.

The initial migration includes tables required for the dev seed ( Company, User, Membership, Customer, Project ). Domain repositories are introduced in Slice 3.

#### Files / modules affected

| Area                | Paths                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------ |
| Infrastructure docs | `docs/infrastructure/SUPABASE_SETUP.md`, `docs/infrastructure/SEED_STRATEGY.md`            |
| Prisma              | `prisma/schema.prisma`, `prisma/migrations/`, `prisma/seed.ts`, `prisma/seed.constants.ts` |
| Database client     | `app/lib/db/prisma.client.ts`                                                              |
| Server route        | `server/api/health.get.ts`                                                                 |
| Config              | `.env.example`, `nuxt.config.ts` ( runtime config for DB URL )                             |
| Scripts             | `package.json` ( `db:migrate`, `db:seed`, `db:reset`, `db:studio` )                        |

#### Services introduced

| Service | Role                |
| ------- | ------------------- |
| None    | Infrastructure only |

#### Development seed ( Slice 1 )

Idempotent `pnpm db:seed` creates:

| Entity            | Purpose                                               |
| ----------------- | ----------------------------------------------------- |
| **Demo Company**  | Tenant fixture for local dev                          |
| **Demo User**     | App user linked to company ( auth linked in Slice 2 ) |
| **Demo Customer** | CRM fixture                                           |
| **Demo Project**  | Project shell for downstream slice testing            |

Seed is **dev and automated testing only** — never run in production. Fixed IDs in `prisma/seed.constants.ts` for stable test references.

#### Dependencies

- Sprint 1.5 codebase
- Supabase project created ( dev )
- Environment variables documented

#### Acceptance criteria

- [x] Supabase PostgreSQL reachable from local Nuxt server
- [x] `pnpm db:migrate` applies migrations cleanly on empty DB
- [x] `pnpm db:seed` is idempotent ( safe to re-run )
- [x] Seed creates Demo Company, User, Customer, Project
- [x] `GET /api/health` returns `{ status: 'ok', db: 'ok' }` when connected
- [x] `GET /api/health` returns `{ status: 'ok', db: 'unconfigured' }` when `DATABASE_URL` absent ( CI )
- [x] `.env.example` lists all required Supabase/DB variables
- [x] CI build and tests pass without database secrets
- [x] **No** repository interfaces or domain services in this slice

#### Testing strategy

| Layer       | Tests                                                                         |
| ----------- | ----------------------------------------------------------------------------- |
| Unit        | Health handler behaviour ( configured / unconfigured / error )                |
| Integration | Health route against local Supabase ( manual ); seed verified after `db:seed` |
| E2E         | None                                                                          |

#### Risks

| Risk                              | Mitigation                                                                 |
| --------------------------------- | -------------------------------------------------------------------------- |
| CI without database secrets       | Health returns `unconfigured`; no DB required in CI                        |
| Prisma + Supabase RLS interaction | Slice 4 adds RLS; Slice 1 uses direct connection for migrations            |
| Seed run in production            | Seed script checks `NODE_ENV` / explicit `ALLOW_SEED` flag                 |
| Tables before repositories        | Tables exist for seed; Slice 3 adds repository layer without schema rework |

---

### Slice 2 — Authentication

#### Objective

Real sign-up, login, logout, and session-protected routes using Supabase Auth behind an AuthAdapter. Unauthenticated users cannot reach the dashboard.

#### Files / modules affected

| Area              | Paths                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------- |
| Auth adapter      | `app/lib/auth/auth.port.ts`, `app/lib/auth/supabase.auth.adapter.ts`                  |
| Server middleware | `server/middleware/auth.ts`                                                           |
| Server routes     | `server/api/auth/login.post.ts`, `logout.post.ts`, `signup.post.ts`, `session.get.ts` |
| Session           | `server/utils/session.ts`                                                             |
| Feature           | `app/features/auth/` ( LoginForm, SignupForm composables )                            |
| Pages             | `app/pages/login.vue`, `app/pages/signup.vue` ( new )                                 |
| Middleware        | `app/middleware/auth.global.ts`                                                       |
| Config            | `.env.example` ( Supabase URL, anon key, service role )                               |
| i18n              | `i18n/locales/nl.ts`, `en.ts` ( auth strings )                                        |

#### Services introduced

| Service                                  | Role                                                |
| ---------------------------------------- | --------------------------------------------------- |
| **MembershipService** ( read-only stub ) | Resolve user id from session — full impl in Slice 3 |
| AuthAdapter                              | Supabase login/signup/logout/session validation     |

#### Dependencies

- Slice 1 ( DB optional for auth-only; user sync deferred to Slice 3 )

#### Acceptance criteria

- [ ] User can sign up with email + password
- [ ] User can log in and reach `/dashboard`
- [ ] User can log out; session cleared; redirected to login
- [ ] Unauthenticated access to `/dashboard` redirects to `/login`
- [ ] Password reset flow works ( Supabase email ) or documented as follow-up with ticket
- [ ] No Supabase keys in client bundle except public anon key
- [ ] Auth errors show Dutch messages in UI

#### Testing strategy

| Layer       | Tests                                                       |
| ----------- | ----------------------------------------------------------- |
| Unit        | AuthAdapter with mocked Supabase client                     |
| Integration | Login/signup API routes with test Supabase project          |
| E2E         | Login flow, logout, protected route redirect ( Playwright ) |

#### Risks

| Risk                            | Mitigation                                                              |
| ------------------------------- | ----------------------------------------------------------------------- |
| SSR session handling            | Use established Nuxt + Supabase server session pattern; test SSR in E2E |
| Email verification blocking dev | Disable confirm email in dev Supabase project                           |
| User record not in app DB yet   | Slice 3 syncs auth user → app User on first login                       |

---

### Slice 3 — Company + Membership model

#### Objective

Introduce **repository pattern** and domain services for Company and Membership. Tables exist from Slice 1 init migration; this slice adds repositories, services, and APIs. After authentication, the system can create and retrieve a company linked to the user.

#### Files / modules affected

| Area               | Paths                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------ |
| Prisma             | Extend models if needed ( no duplicate table creation )                                    |
| Repository pattern | `app/services/repositories/README.md`, base interfaces                                     |
| Repositories       | `company.repository.ts`, `membership.repository.ts`, `user.repository.ts`                  |
| Services           | `app/services/company/company.service.ts`, `app/services/membership/membership.service.ts` |
| Types              | `app/types/company.ts`, `app/types/membership.ts`                                          |
| Server routes      | `server/api/companies/index.post.ts`, `[id].get.ts`                                        |
| Events             | `app/services/events/` ( minimal bus ), `CompanyRegistered` handler → AuditService stub    |

#### Services introduced

| Service                               | Role                                             |
| ------------------------------------- | ------------------------------------------------ |
| **CompanyService**                    | Create/read company; no settings yet             |
| **MembershipService**                 | Link user ↔ company; assign Owner role on create |
| **AuditService** ( append-only stub ) | Log `CompanyRegistered`                          |

#### Dependencies

- Slice 1, Slice 2

#### Acceptance criteria

- [ ] Authenticated user can create one Company ( name required )
- [ ] Creator receives `Owner` role via Membership
- [ ] `GET /api/companies/current` returns user's company
- [ ] User profile synced from Supabase auth id to app `User` table on first login
- [ ] Sprint 2 constraint: one user → one company enforced at service layer
- [ ] `CompanyRegistered` event emitted and audit row created

#### Testing strategy

| Layer       | Tests                                             |
| ----------- | ------------------------------------------------- |
| Unit        | CompanyService, MembershipService with fake repos |
| Integration | Create company API; duplicate company rejected    |
| E2E         | Deferred to Slice 5 onboarding flow               |

#### Risks

| Risk                             | Mitigation                                                    |
| -------------------------------- | ------------------------------------------------------------- |
| Auth user / app user id mismatch | Single sync on login in MembershipService                     |
| Orphan auth users                | Onboarding ( Slice 5 ) forces company create before dashboard |

---

### Slice 4 — Multi-tenancy enforcement

#### Objective

Guarantee Company A cannot read or write Company B data. Tenant context flows from session through every API route and repository query.

#### Files / modules affected

| Area              | Paths                                                           |
| ----------------- | --------------------------------------------------------------- |
| Prisma / Supabase | RLS policies on all tenant tables ( migration + SQL )           |
| Server            | `server/utils/tenant-context.ts`                                |
| Service           | `app/services/authorization/authorization.service.ts`           |
| Permissions       | `app/types/permissions.ts`, `app/constants/roles.ts`            |
| Repositories      | All repos accept `TenantContext` and filter `companyId`         |
| Server middleware | Extend `server/middleware/auth.ts` → attach `companyId`, `role` |
| Docs              | `docs/infrastructure/RLS_POLICIES.md` ( new )                   |
| Tests             | `tests/integration/tenant-isolation.spec.ts`                    |

#### Services introduced

| Service                  | Role                                                         |
| ------------------------ | ------------------------------------------------------------ |
| **AuthorizationService** | `check(permission, context)` for Owner/Admin/Estimator/Field |

#### Dependencies

- Slice 3

#### Acceptance criteria

- [ ] Every tenant table has `company_id` NOT NULL + index
- [ ] RLS enabled; policies tested with two company fixtures
- [ ] API route without company context returns 403
- [ ] Cross-tenant ID in URL returns 404 ( not 403, to avoid leaking existence )
- [ ] Repository integration test proves Company B cannot query Company A rows
- [ ] AuthorizationService unit tests cover all four roles × core permissions matrix

#### Testing strategy

| Layer       | Tests                                    |
| ----------- | ---------------------------------------- |
| Unit        | AuthorizationService permission matrix   |
| Integration | Two-tenant isolation tests ( mandatory ) |
| E2E         | None yet                                 |

#### Risks

| Risk                            | Mitigation                                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------- |
| RLS bypass via service role     | App server uses restricted role where possible; service role only in migrations/admin |
| Missing companyId on new tables | PR checklist: every new model includes tenant + RLS in same slice                     |
| Performance                     | Composite indexes `(company_id, id)` from start                                       |

---

### Slice 5 — Owner onboarding

#### Objective

New owner completes company profile and lands on a meaningful empty dashboard. Default templates and rate placeholders seeded. **Working end-to-end:** sign up → company setup → dashboard.

#### Files / modules affected

| Area      | Paths                                                               |
| --------- | ------------------------------------------------------------------- |
| Facade    | `app/services/workflows/company-setup.workflow.ts`                  |
| Services  | Extend **CompanyService** ( settings, branding fields )             |
| Feature   | `app/features/onboarding/` ( wizard steps )                         |
| Pages     | `app/pages/onboarding/index.vue`, middleware redirect if incomplete |
| Dashboard | Update `app/features/dashboard/` — empty state with CTA             |
| Seed      | `prisma/seed/default-templates.ts` ( assumptions/exclusions NL )    |
| i18n      | Onboarding + empty state strings                                    |

#### Services introduced

| Service                           | Role                                                     |
| --------------------------------- | -------------------------------------------------------- |
| **CompanySetupWorkflow**          | Orchestrate signup → company → seed defaults → dashboard |
| **TemplateService** ( seed only ) | Insert default assumption/exclusion templates            |

#### Dependencies

- Slices 1–4

#### Acceptance criteria

- [ ] New user without company redirected to onboarding ( not dashboard )
- [ ] Owner completes: company name, address, KvK/BTW optional, default hourly rate
- [ ] Default NL templates seeded for assumptions/exclusions
- [ ] After completion, dashboard shows empty state: " Eerste project aanmaken "
- [ ] Returning user skips onboarding
- [ ] Solo mode: no team/invite UI visible
- [ ] Full E2E: signup → onboarding → dashboard empty state

#### Testing strategy

| Layer       | Tests                                                           |
| ----------- | --------------------------------------------------------------- |
| Unit        | CompanySetupWorkflow with fakes                                 |
| Integration | Onboarding API completes and marks company `onboardingComplete` |
| E2E         | **Golden path part 1:** register → onboard → dashboard          |

#### Risks

| Risk                     | Mitigation                                                 |
| ------------------------ | ---------------------------------------------------------- |
| Long wizard abandonment  | Minimal required fields only; optional settings in Slice 8 |
| Re-onboarding on refresh | Idempotent completion flag on Company                      |

---

### Slice 6 — Customers

#### Objective

Create and list Customers ( Klant ) with ContactPerson. Enables project creation in Slice 7.

#### Files / modules affected

| Area          | Paths                                                    |
| ------------- | -------------------------------------------------------- |
| Prisma        | `Customer`, `ContactPerson` + migration                  |
| Repositories  | `customer.repository.ts`, `contact-person.repository.ts` |
| Services      | `customer.service.ts`, `contact-person.service.ts`       |
| Feature       | `app/features/customers/`                                |
| Pages         | `app/pages/customers/index.vue`, `[id].vue`, `new.vue`   |
| Server routes | `server/api/customers/**`                                |
| Navigation    | `app/config/navigation.ts` ( enable Customers )          |

#### Services introduced

| Service                  | Role                 |
| ------------------------ | -------------------- |
| **CustomerService**      | CRUD, company-scoped |
| **ContactPersonService** | CRUD under Customer  |

#### Dependencies

- Slice 5

#### Acceptance criteria

- [ ] Owner/Admin/Estimator/Field can create customer ( Field: limited per product matrix )
- [ ] Customer list searchable by name
- [ ] ContactPerson optional on create, addable later
- [ ] All records tenant-scoped; isolation tests pass
- [ ] Dutch UI labels from TERMINOLOGY.md ( Klant, Contactpersoon )

#### Testing strategy

| Layer       | Tests                       |
| ----------- | --------------------------- |
| Unit        | CustomerService CRUD        |
| Integration | API CRUD + tenant isolation |
| E2E         | Create customer from UI     |

#### Risks

| Risk                | Mitigation                                                           |
| ------------------- | -------------------------------------------------------------------- |
| Duplicate customers | Soft dedupe hint in service ( same phone/email ) — no merge UI in S2 |

---

### Slice 7 — Projects + dashboard

#### Objective

Create Projects linked to Customer and address. Dashboard shows real project list with status. Thin project detail shell for downstream tabs.

#### Files / modules affected

| Area          | Paths                                                            |
| ------------- | ---------------------------------------------------------------- |
| Prisma        | `Project` + migration                                            |
| Services      | `project.service.ts`                                             |
| Feature       | `app/features/projects/`                                         |
| Pages         | `app/pages/projects/index.vue`, `[id]/index.vue`, `new.vue`      |
| Dashboard     | Wire real stats + project list                                   |
| Server routes | `server/api/projects/**`                                         |
| Types         | `app/types/project.ts` ( status enum: draft, quoted, won, lost ) |

#### Services introduced

| Service            | Role                                   |
| ------------------ | -------------------------------------- |
| **ProjectService** | CRUD, status transitions, list filters |

#### Dependencies

- Slice 6

#### Acceptance criteria

- [ ] Create project: customer, address, type ( interior/exterior/both ), description
- [ ] Dashboard lists projects with status badges
- [ ] Filter: all / needs quote / quoted / won / lost
- [ ] Project detail page opens with tab shell ( empty tabs until later slices )
- [ ] `ProjectCreated` event + audit log
- [ ] Mobile-first project list usable on 375px viewport

#### Testing strategy

| Layer       | Tests                             |
| ----------- | --------------------------------- |
| Unit        | ProjectService status transitions |
| Integration | Project API + tenant isolation    |
| E2E         | Create project from dashboard CTA |

#### Risks

| Risk             | Mitigation                                                        |
| ---------------- | ----------------------------------------------------------------- |
| Tab shell rework | Define tab routes early: `inspection`, `calculation`, `quotation` |

---

### Slice 8 — Company settings + rate defaults

#### Objective

Owner/Admin edits company profile, default hourly rate, material markup, quote validity days, and template snippets. Feeds PricingEngine in Slice 16.

#### Files / modules affected

| Area          | Paths                                                                    |
| ------------- | ------------------------------------------------------------------------ |
| Prisma        | `CompanySettings`, `RateCard`, `Template` + migration                    |
| Services      | Extend **CompanyService**; `rate-card.service.ts`, `template.service.ts` |
| Feature       | `app/features/settings/`                                                 |
| Pages         | `app/pages/settings/company.vue`, `settings/quote-defaults.vue`          |
| Server routes | `server/api/settings/**`                                                 |

#### Services introduced

| Service                      | Role                               |
| ---------------------------- | ---------------------------------- |
| **RateCardService**          | Company default rates              |
| **TemplateService** ( full ) | Assumption/exclusion template CRUD |

#### Dependencies

- Slice 5 ( company exists )

#### Acceptance criteria

- [ ] Edit company name, address, logo upload deferred or URL-only in S2
- [ ] Set default hourly rate, €/m² wall rate, quote validity days
- [ ] Edit default assumption/exclusion template text ( NL )
- [ ] Field role cannot access settings routes ( 403 )
- [ ] Changes persist and appear on next quotation draft

#### Testing strategy

| Layer       | Tests                              |
| ----------- | ---------------------------------- |
| Unit        | RateCardService, TemplateService   |
| Integration | Settings API authorization by role |
| E2E         | Owner updates hourly rate          |

#### Risks

| Risk                      | Mitigation                                                              |
| ------------------------- | ----------------------------------------------------------------------- |
| Settings without consumer | RateCard read by PricingEngine in Slice 16 — until then manual API test |

---

### Slice 9 — Inspection + SiteAreas

#### Objective

Start an Inspection on a Project; add SiteAreas ( elevations/rooms ); mark areas not visited. Mobile linear step entry point.

#### Files / modules affected

| Area          | Paths                                                                |
| ------------- | -------------------------------------------------------------------- |
| Prisma        | `Inspection`, `SiteArea` + migration                                 |
| Services      | `inspection.service.ts`, `site-area.service.ts`                      |
| Facade        | `app/services/workflows/inspection.workflow.ts`                      |
| Feature       | `app/features/inspection/`                                           |
| Pages         | `app/pages/projects/[id]/inspection/index.vue`, `areas/[areaId].vue` |
| Server routes | `server/api/projects/[id]/inspection/**`                             |

#### Services introduced

| Service                | Role                                                   |
| ---------------------- | ------------------------------------------------------ |
| **InspectionService**  | Start, complete, lock ( lock used in Slice 18 )        |
| **SiteAreaService**    | Elevation/Room CRUD, not-visited flag                  |
| **InspectionWorkflow** | Start inspection + default areas template for painting |

#### Dependencies

- Slice 7

#### Acceptance criteria

- [ ] One active Inspection per project ( or explicit re-inspection rules documented )
- [ ] Add/rename SiteAreas: Voorgevel, Achtergevel, Hal, etc.
- [ ] Mark elevation " niet bezocht " → `SiteAreaMarkedNotVisited` event
- [ ] Complete inspection button ( does not require photos yet )
- [ ] Mobile: linear flow entry from project detail
- [ ] Desktop: tab view preserved

#### Testing strategy

| Layer       | Tests                                     |
| ----------- | ----------------------------------------- |
| Unit        | InspectionService lifecycle               |
| Integration | Inspection API scoped to project + tenant |
| E2E         | Add two areas, mark one not visited       |

#### Risks

| Risk                      | Mitigation                                          |
| ------------------------- | --------------------------------------------------- |
| Multiple open inspections | Service enforces single open Inspection per project |

---

### Slice 10 — Storage + photo upload

#### Objective

Capture/upload photos linked to SiteArea. Bytes in R2; metadata in DB. Presigned upload from client.

#### Files / modules affected

| Area          | Paths                                                                 |
| ------------- | --------------------------------------------------------------------- |
| Adapter       | `app/lib/storage/storage.port.ts`, `cloudflare-r2.storage.adapter.ts` |
| Prisma        | `Photo` + migration                                                   |
| Services      | `photo.service.ts`                                                    |
| Feature       | Extend `app/features/inspection/` ( camera/upload UI )                |
| Server routes | `server/api/photos/upload-url.post.ts`, `photos/index.post.ts`        |
| Config        | `.env.example` ( R2 credentials )                                     |

#### Services introduced

| Service            | Role                                                         |
| ------------------ | ------------------------------------------------------------ |
| **PhotoService**   | Register metadata, request presigned URL, link to SiteArea   |
| **StorageAdapter** | R2 presigned put/get, key prefix `companies/{companyId}/...` |

#### Dependencies

- Slice 9

#### Acceptance criteria

- [ ] Request presigned URL → upload image → confirm → Photo record created
- [ ] Photo appears in SiteArea gallery
- [ ] Storage keys tenant-scoped
- [ ] Client-side image compression before upload ( product requirement )
- [ ] `PhotoUploaded` event emitted
- [ ] Upload works on mobile Safari ( E2E or manual checklist )
- [ ] 10+ photos on one inspection without failure

#### Testing strategy

| Layer       | Tests                                                  |
| ----------- | ------------------------------------------------------ |
| Unit        | PhotoService with fake StorageAdapter                  |
| Integration | Upload flow with MinIO/R2 dev bucket or mocked adapter |
| E2E         | Upload photo in inspection flow                        |

#### Risks

| Risk               | Mitigation                                    |
| ------------------ | --------------------------------------------- |
| R2 CORS            | Configure bucket CORS for dev/staging origins |
| Large photos on 4G | Client compression + progress indicator       |

---

### Slice 11 — Offline photo queue

#### Objective

Site capture works without connectivity; photos sync when online. Clear pending state in UI.

#### Files / modules affected

| Area          | Paths                                                             |
| ------------- | ----------------------------------------------------------------- |
| Client lib    | `app/lib/offline/photo-queue.ts`, `app/lib/offline/indexed-db.ts` |
| Composable    | `app/composables/usePhotoQueue.ts`                                |
| Service       | `sync.service.ts` ( server )                                      |
| Server routes | `server/api/sync/batch.post.ts`                                   |
| Feature       | Offline banner, pending badges on photos                          |
| i18n          | Offline status strings                                            |

#### Services introduced

| Service         | Role                                                |
| --------------- | --------------------------------------------------- |
| **SyncService** | Idempotent batch ingest; map local ids → server ids |

#### Dependencies

- Slice 10

#### Acceptance criteria

- [ ] Capture photo offline → stored in IndexedDB with local id
- [ ] Banner: " Wijzigingen worden verzonden zodra u online bent "
- [ ] On reconnect, queue uploads and resolves id mapping
- [ ] Duplicate batch submission is idempotent
- [ ] Offline queue survives page refresh
- [ ] No fake AI results while offline

#### Testing strategy

| Layer       | Tests                                                        |
| ----------- | ------------------------------------------------------------ |
| Unit        | Photo queue ordering, idempotency keys                       |
| Integration | Sync batch API                                               |
| E2E         | Playwright offline mode: capture → go online → photo visible |

#### Risks

| Risk                   | Mitigation                                |
| ---------------------- | ----------------------------------------- |
| IndexedDB quota        | Compress images; warn if quota exceeded   |
| Partial upload failure | Retry with backoff; retain blob until ack |

---

### Slice 12 — Vision pipeline

#### Objective

Async AI analysis of uploaded photos. Provider-blind VisionPort; results stored as job status — not yet shown as Observations ( Slice 13 ).

#### Files / modules affected

| Area     | Paths                                                                          |
| -------- | ------------------------------------------------------------------------------ |
| Adapter  | `app/lib/vision/vision.port.ts`, `vision.types.ts`, `openai.vision.adapter.ts` |
| Mapper   | `app/lib/vision/vision-result.mapper.ts`                                       |
| Prisma   | `VisionJob` + migration                                                        |
| Services | `vision-orchestration.service.ts`                                              |
| Jobs     | `server/tasks/vision.process.ts` or DB-backed queue                            |
| Outbox   | Transactional outbox for `VisionCompleted` ( per architecture self-review )    |
| Config   | `.env.example` ( OpenAI key )                                                  |

#### Services introduced

| Service                             | Role                                                     |
| ----------------------------------- | -------------------------------------------------------- |
| **VisionOrchestrationService**      | Enqueue on PhotoUploaded; invoke VisionPort; emit events |
| **NotificationService** ( minimal ) | In-app " analyse gereed "                                |

#### Dependencies

- Slice 10

#### Acceptance criteria

- [ ] PhotoUploaded enqueues VisionJob
- [ ] Worker processes job asynchronously
- [ ] VisionPort returns normalised `VisionResult` — no provider id in domain
- [ ] Success → `VisionCompleted`; failure → `VisionFailed` with retry ( 3× )
- [ ] Painter can continue inspection while jobs run
- [ ] Per-photo status badge: pending / done / failed
- [ ] Manual retry button on failed photos
- [ ] Contract test: OpenAI adapter against recorded fixture

#### Testing strategy

| Layer       | Tests                                                            |
| ----------- | ---------------------------------------------------------------- |
| Unit        | VisionResultMapper, orchestration with fake VisionPort           |
| Integration | Job queue processes mock result                                  |
| E2E         | Upload photo → wait for status badge ( mock vision in test env ) |

#### Risks

| Risk               | Mitigation                                                       |
| ------------------ | ---------------------------------------------------------------- |
| OpenAI cost in dev | Mock adapter in test/CI; real adapter in staging only            |
| Slow analysis      | Async by design; notify when ready                               |
| Outbox complexity  | Minimal outbox table in this slice — mandatory before production |

---

### Slice 13 — Observations + Estimates + review UI

#### Objective

Vision results become Observations/Detections with Confidence and Origin. Painter reviews inline on photos; Estimates created from accepted detections.

#### Files / modules affected

| Area     | Paths                                              |
| -------- | -------------------------------------------------- |
| Prisma   | `Observation`, `Detection`, `Estimate` + migration |
| Services | `observation.service.ts`, `estimate.service.ts`    |
| Feature  | Detection review UI on photo detail                |
| Pages    | Photo detail with inline accept/reject             |
| Types    | `app/types/origin.ts`, `app/types/confidence.ts`   |

#### Services introduced

| Service                | Role                                   |
| ---------------------- | -------------------------------------- |
| **ObservationService** | CRUD Observations; Origin mandatory    |
| **EstimateService**    | Unconfirmed quantities from detections |

#### Dependencies

- Slice 12

#### Acceptance criteria

- [ ] VisionCompleted creates Observations ( Origin: `AI` ) with Confidence
- [ ] Painter accepts/rejects Detection → Estimate or dismiss
- [ ] Painter adds manual Observation ( Origin: `Painter` )
- [ ] All quantities remain Estimates — no Measurements yet
- [ ] Inline review on photo ( mobile + desktop )
- [ ] Low confidence shows " Even controleren "
- [ ] Field role cannot confirm detections ( per permission matrix )

#### Testing strategy

| Layer       | Tests                                                  |
| ----------- | ------------------------------------------------------ |
| Unit        | ObservationService Origin enforcement, EstimateService |
| Integration | VisionCompleted → observations created                 |
| E2E         | Accept one detection, reject one, add manual           |

#### Risks

| Risk                | Mitigation                                    |
| ------------------- | --------------------------------------------- |
| AI overconfidence   | Confidence always visible; never auto-confirm |
| m² from photo alone | Estimates only; labels show unconfirmed state |

---

### Slice 14 — Confirmation + Measurements

#### Objective

Professional sign-off converts Estimates to Measurements. Confirmation is server-authoritative ( requires online ).

#### Files / modules affected

| Area          | Paths                                               |
| ------------- | --------------------------------------------------- |
| Prisma        | `Confirmation`, `Measurement` + migration           |
| Services      | `confirmation.service.ts`, `measurement.service.ts` |
| Feature       | Confirmation UI step in inspection/review flow      |
| Server routes | `server/api/.../confirm.post.ts`                    |

#### Services introduced

| Service                 | Role                                                |
| ----------------------- | --------------------------------------------------- |
| **ConfirmationService** | Sign-off; immutable Confirmation record             |
| **MeasurementService**  | Create only via Confirmation; Override → new Origin |

#### Dependencies

- Slice 13

#### Acceptance criteria

- [ ] Estimator/Owner/Admin can confirm SiteArea quantities
- [ ] Confirmation creates Measurements; Confirmation record immutable
- [ ] Manual override logged with Origin `Painter`, audit entry
- [ ] Field role cannot confirm
- [ ] Offline: Estimates sync; Confirmation UI disabled with message
- [ ] `ConfirmationRecorded` and `MeasurementCreated` events emitted
- [ ] No Measurement without Confirmation path ( service rejects )

#### Testing strategy

| Layer       | Tests                                    |
| ----------- | ---------------------------------------- |
| Unit        | MeasurementService rejects direct create |
| Integration | Confirm flow end-to-end                  |
| E2E         | Confirm measurements after review        |

#### Risks

| Risk                 | Mitigation                             |
| -------------------- | -------------------------------------- |
| Offline confirmation | Block UI server-side; product-approved |

---

### Slice 15 — CalculationService ( quantities only )

#### Objective

Build quantity snapshot from Measurements: sections ( Schilderwerk, Steigerwerk, Houtreparatie, Overig ), unit totals, material consumption. **No money fields.**

#### Files / modules affected

| Area     | Paths                                                                                       |
| -------- | ------------------------------------------------------------------------------------------- |
| Prisma   | `Calculation`, `CalculationSection`, `CalculationLine` ( quantity fields only ) + migration |
| Services | `calculation.service.ts`, `material-catalog.service.ts`                                     |
| Feature  | `app/features/calculation/` ( quantity view )                                               |
| Pages    | `app/pages/projects/[id]/calculation/index.vue`                                             |

#### Services introduced

| Service                    | Role                                             |
| -------------------------- | ------------------------------------------------ |
| **CalculationService**     | Deterministic quantity arithmetic only           |
| **MaterialCatalogService** | Spread rates, pack sizes for quantity conversion |

#### Dependencies

- Slice 14, Slice 8 ( materials seed )

#### Acceptance criteria

- [ ] Measurement changes invalidate/recalculate quantity draft
- [ ] Sections match product critique structure
- [ ] Line items show unit explicitly ( m², stuks, lm, uren )
- [ ] Estimate-sourced lines labelled separately from Measurement-sourced
- [ ] No € amounts in CalculationService output
- [ ] Manual quantity override allowed with audit
- [ ] `QuantitiesCalculated` event emitted

#### Testing strategy

| Layer       | Tests                                                          |
| ----------- | -------------------------------------------------------------- |
| Unit        | CalculationService fixture tests ( known inputs → quantities ) |
| Integration | Recalculate on Measurement change                              |
| E2E         | View calculation sections after confirm                        |

#### Risks

| Risk                      | Mitigation                                                   |
| ------------------------- | ------------------------------------------------------------ |
| Quantity/price conflation | Lint: CalculationService files must not import PricingEngine |
| Missing sections          | Painting defaults seeded in MaterialCatalog                  |

---

### Slice 16 — PricingEngine

#### Objective

Apply commercial pricing to quantity snapshot: RateCard, PriceRules, markup, VAT, line totals.

#### Files / modules affected

| Area     | Paths                                                                       |
| -------- | --------------------------------------------------------------------------- |
| Services | `pricing.engine.ts`, `price-rule.service.ts`                                |
| Prisma   | Extend Calculation lines with priced fields ( or separate PricingSnapshot ) |
| Feature  | Extend calculation UI with prices ( role-gated )                            |
| Utils    | Decimal library wrapper `app/utils/decimal.ts`                              |

#### Services introduced

| Service              | Role                                                           |
| -------------------- | -------------------------------------------------------------- |
| **PricingEngine**    | Rates, rules, VAT, totals — consumes CalculationService output |
| **PriceRuleService** | Substrate multipliers, monument surcharge, etc.                |

#### Dependencies

- Slice 15, Slice 8

#### Acceptance criteria

- [ ] PricingEngine consumes quantity snapshot; produces priced lines
- [ ] Default rates from RateCard pre-filled
- [ ] PriceRules apply deterministically ( e.g. substrate C ×1.5 )
- [ ] VAT ( NL BTW ) calculated correctly on fixture tests
- [ ] Field role API responses omit all price fields
- [ ] Manual price override with audit
- [ ] `PricingApplied` event emitted
- [ ] No floats — decimal library only

#### Testing strategy

| Layer       | Tests                                                     |
| ----------- | --------------------------------------------------------- |
| Unit        | PricingEngine fixtures ( quantities → expected € totals ) |
| Integration | Field role gets 403 or stripped DTO on price endpoints    |
| E2E         | Estimator sees prices; Field does not                     |

#### Risks

| Risk                                       | Mitigation                                                 |
| ------------------------------------------ | ---------------------------------------------------------- |
| Thin PricingEngine merged with Calculation | Separate service files + forbidden import lint             |
| BTW edge cases                             | Fixture tests for 9% / 21% scenarios documented in product |

---

### Slice 17 — Quotation draft + templates

#### Objective

Build Quotation draft from priced calculation: Client addressee, assumptions, exclusions, validity, scope text.

#### Files / modules affected

| Area          | Paths                                          |
| ------------- | ---------------------------------------------- |
| Prisma        | `Quotation`, `QuotationClient` + migration     |
| Services      | `quotation.service.ts`                         |
| Facade        | `app/services/workflows/quotation.workflow.ts` |
| Feature       | `app/features/quotation/`                      |
| Pages         | `app/pages/projects/[id]/quotation/index.vue`  |
| Gap questions | Simple checklist UI ( scaffolding, occupancy ) |

#### Services introduced

| Service                     | Role                                                 |
| --------------------------- | ---------------------------------------------------- |
| **QuotationService**        | Draft CRUD, Client addressee, assumptions/exclusions |
| **QuotationWorkflow**       | Prepare quotation from project                       |
| **RiskService** ( minimal ) | Gap prompts from not-visited areas + risks           |

#### Dependencies

- Slice 16

#### Acceptance criteria

- [ ] Quotation draft pulls priced lines from PricingEngine
- [ ] Client ( Opdrachtgever ) defaults from Customer; editable
- [ ] Assumptions/exclusions pre-filled from TemplateService
- [ ] Validity date from company defaults
- [ ] Gap questions must be answered or explicitly skipped before approval ( Slice 18 )
- [ ] Estimates on quotation clearly labelled if present
- [ ] Mobile linear flow: Review → Price → Quote text

#### Testing strategy

| Layer       | Tests                             |
| ----------- | --------------------------------- |
| Unit        | QuotationService draft assembly   |
| Integration | Draft reflects pricing changes    |
| E2E         | Edit assumptions text, save draft |

#### Risks

| Risk                        | Mitigation                                                       |
| --------------------------- | ---------------------------------------------------------------- |
| LLM text assist scope creep | **Out of Sprint 2** — templates only unless explicit slice added |

---

### Slice 18 — Approval + PDF + QuotationVersion

#### Objective

Mandatory approval gate; immutable QuotationVersion; server-generated PDF stored in R2.

#### Files / modules affected

| Area          | Paths                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------ |
| Prisma        | `QuotationVersion`, `Attachment` + migration                                                     |
| Adapters      | `app/lib/pdf/pdf.port.ts`, `server-pdf.adapter.ts`                                               |
| Services      | Extend **QuotationService** ( approve ), `pdf-orchestration.service.ts`, `attachment.service.ts` |
| Outbox        | Transactional outbox for PDF generation                                                          |
| Feature       | Approval modal, PDF preview                                                                      |
| Server routes | `server/api/quotations/[id]/approve.post.ts`, `pdf.get.ts`                                       |

#### Services introduced

| Service                     | Role                                             |
| --------------------------- | ------------------------------------------------ |
| **PdfOrchestrationService** | Build payload, call PdfAdapter, store Attachment |
| **AttachmentService**       | PDF metadata + download URL                      |

#### Dependencies

- Slice 17

#### Acceptance criteria

- [ ] Approval requires explicit assumptions/exclusions confirmation ( checkbox )
- [ ] Approved quotation creates immutable QuotationVersion
- [ ] PDF generated server-side only after approval
- [ ] PDF includes company branding, scope, totals, validity, BTW breakdown
- [ ] Preview and download work on mobile and desktop
- [ ] `QuotationApproved`, `QuotationPdfGenerated` events; Inspection locked
- [ ] PDF failure shows error with retry — not silent
- [ ] No PDF without approval

#### Testing strategy

| Layer       | Tests                                             |
| ----------- | ------------------------------------------------- |
| Unit        | PdfOrchestration with fake PdfAdapter             |
| Integration | Approve → version created → PDF attachment exists |
| E2E         | Full approve + download PDF ( test env mock PDF ) |

#### Risks

| Risk                       | Mitigation                                                |
| -------------------------- | --------------------------------------------------------- |
| Client-side PDF temptation | Architecture forbids; server-only enforced in code review |
| PDF layout iteration       | HTML template approach for easier change                  |

---

### Slice 19 — Pipeline status + copy project + revisions

#### Objective

Mark quotation sent; update project status; copy project; create revised quotation version from existing project.

#### Files / modules affected

| Area     | Paths                                                                          |
| -------- | ------------------------------------------------------------------------------ |
| Services | Extend **ProjectService** ( copy ), **QuotationService** ( supersede version ) |
| Feature  | Dashboard filters, copy button, mark sent                                      |
| Pages    | Project history tab ( version list )                                           |
| Optional | `app/lib/email/` if email send included — else manual share only               |

#### Services introduced

| None new | Extends existing services |

#### Dependencies

- Slice 18, Slice 7

#### Acceptance criteria

- [ ] Mark quotation sent → project status `quoted`
- [ ] Mark won / lost manually
- [ ] Copy project duplicates Customer link, creates new Project shell ( not full inspection clone — document what copies )
- [ ] Revise quote: new draft from prior version → new PDF on re-approval
- [ ] Version history shows date + total per version
- [ ] Dashboard filters match status
- [ ] Product critique: copy project prominent on dashboard

#### Testing strategy

| Layer       | Tests                                                     |
| ----------- | --------------------------------------------------------- |
| Unit        | ProjectService.copy, version supersede                    |
| Integration | Status transitions                                        |
| E2E         | Copy project → new project visible; revise → two versions |

#### Risks

| Risk                 | Mitigation                                                                  |
| -------------------- | --------------------------------------------------------------------------- |
| Copy scope ambiguity | Copy project structure + settings, not photos by default ( document in UI ) |

---

### Slice 20 — Roles, audit, golden-path E2E

#### Objective

Harden Field role enforcement, complete AuditService coverage, team invite ( optional minimal ), and full product acceptance E2E test.

#### Files / modules affected

| Area     | Paths                                                          |
| -------- | -------------------------------------------------------------- |
| Services | Full **AuditService**, extend **MembershipService** ( invite ) |
| Feature  | `app/features/settings/team.vue` ( hidden solo mode )          |
| Tests    | `tests/e2e/golden-path.spec.ts`                                |
| Docs     | Update DEFINITION_OF_DONE if needed                            |

#### Services introduced

| Service                          | Role                                          |
| -------------------------------- | --------------------------------------------- |
| **AuditService** ( complete )    | Confirmations, overrides, approvals, versions |
| **MembershipService** ( invite ) | Owner invites Field user                      |

#### Dependencies

- All prior slices

#### Acceptance criteria

- [ ] Field user: upload photos ✓, see prices ✗, confirm detections ✗
- [ ] Audit log records: Confirmation, Override, Approval, Version create
- [ ] Invite flow works when owner invites ( optional: can defer invite UI if solo mode sufficient )
- [ ] **Golden-path E2E** passes: register → onboard → customer → project → inspection ( 3 photos ) → mock vision → confirm → calculate → quote → approve → PDF
- [ ] All product acceptance criteria §16 in SPRINT_2_PRODUCT_DESIGN.md mapped to tests
- [ ] CI green on main

#### Testing strategy

| Layer       | Tests                                      |
| ----------- | ------------------------------------------ |
| Unit        | Audit append-only enforcement              |
| Integration | Field role stripped responses              |
| E2E         | **Golden path** + Field role negative test |

#### Risks

| Risk                    | Mitigation                                        |
| ----------------------- | ------------------------------------------------- |
| E2E flakiness on vision | Mock vision adapter in test environment           |
| Invite scope creep      | Minimal invite; no role editor beyond Owner/Field |

---

## Product acceptance mapping

| Product criterion ( §16 )                         | Slice             |
| ------------------------------------------------- | ----------------- |
| 1. Register, company, login mobile + desktop      | 2, 3, 5           |
| 2. Customer + project with address                | 6, 7              |
| 3. Inspection: areas, 10+ photos, notes           | 9, 10, 11         |
| 4. AI detections with confidence                  | 12, 13            |
| 5. Confirm/edit/reject + measurements             | 13, 14            |
| 6. Gap-filling questions                          | 17                |
| 7. Calculation line items editable                | 15, 16            |
| 8. Quote scope, assumptions, exclusions, validity | 17                |
| 9. Preview + download PDF                         | 18                |
| 10. Dashboard status                              | 7, 19             |
| 11. Revise quote, new PDF version                 | 19                |
| 12. Complete exterior job without docs            | 20 ( golden E2E ) |

---

## Explicitly out of Sprint 2 scope

| Item                           | Notes                                           |
| ------------------------------ | ----------------------------------------------- |
| Feature flags infrastructure   | Architecture reserved; post-S2                  |
| Trade Module extraction        | Painting in core; extract on second trade       |
| LlmAdapter text assist         | Templates only unless approved add-on slice     |
| Email send ( Resend )          | Manual PDF share OK; email optional in Slice 19 |
| Maps / address autocomplete    | Nice-to-have; manual address entry sufficient   |
| Payments / billing             | Future                                          |
| Multi-company per user         | Deferred                                        |
| SSO / social login             | Deferred                                        |
| Native apps                    | PWA only                                        |
| Quick quote without inspection | Should-have; defer unless capacity              |
| GraphQL                        | REST only                                       |

---

## CI evolution per slice

| Milestone | CI addition                                     |
| --------- | ----------------------------------------------- |
| Slice 1   | Document DB setup; optional migrate check       |
| Slice 2+  | Auth E2E with test Supabase                     |
| Slice 4   | Tenant isolation integration tests ( required ) |
| Slice 12  | Mock vision in CI; no OpenAI key required       |
| Slice 20  | Golden-path E2E required on every PR            |

---

## Review checklist ( for each slice PR )

- [ ] Delivers vertical working software
- [ ] Tenant isolation preserved ( Slice 4+ )
- [ ] Origin on new business entities ( Slice 13+ )
- [ ] Dutch UI strings via i18n
- [ ] Unit + integration tests added
- [ ] E2E updated if user-facing
- [ ] `.env.example` updated if new secrets
- [ ] No business logic in Vue components or composables
- [ ] Definition of Done satisfied

---

## Approval gate

| Item                                 | Status                           |
| ------------------------------------ | -------------------------------- |
| SPRINT_2_IMPLEMENTATION_PLAN.md v1.1 | **Approved**                     |
| Slice 1                              | **Complete**                     |
| Slice 2                              | **Next**                         |
| Slice 2+ code                        | Blocked until prior slice merged |

---

## Related documents

| Document                                                            | Relationship                                   |
| ------------------------------------------------------------------- | ---------------------------------------------- |
| [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md)            | Architectural constraints this plan implements |
| [SPRINT_2_PRODUCT_DESIGN.md](../product/SPRINT_2_PRODUCT_DESIGN.md) | Product acceptance criteria                    |
| [UBIQUITOUS_LANGUAGE.md](./UBIQUITOUS_LANGUAGE.md)                  | Naming for services and types                  |
| [TERMINOLOGY.md](./TERMINOLOGY.md)                                  | Dutch UI strings                               |
| [DEFINITION_OF_DONE.md](./DEFINITION_OF_DONE.md)                    | Merge criteria per slice                       |

---

**Next step:** Slice 2 — Authentication.
