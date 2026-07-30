# Qeezy — Project Memory

Version: 1.2  
Last Updated: 2026-07-30  
Status: Active

---

## Purpose

This document captures architectural decisions and structural conventions that every developer and AI agent must follow when working on Qeezy.

---

## Layered Architecture

Qeezy follows a strict layered architecture. Dependencies flow downward only — never upward, never skipping layers.

```
Presentation Layer       app/pages/, app/layouts/, app/components/ui/
        ↓
Feature Layer            app/features/<feature>/
        ↓
Service Layer            app/services/
        ↓
External Adapter Layer   app/lib/
        ↓
Infrastructure           Database, storage, auth providers (Sprint 2+)
```

### Presentation Layer

- Vue pages, layouts, and UI components
- Renders data and handles user interaction
- **Never contains business logic**

### Feature Layer

- Self-contained feature modules (`dashboard`, future: `customers`, `quotes`)
- Composes UI components into feature-specific views
- Orchestrates calls to the Service Layer
- **Never talks directly to external systems**

### Service Layer (`app/services/`)

- **All business logic lives here**
- Future examples: `QuoteService`, `CalculationService`, `VisionService`, `PricingService`, `ImageAnalysisService`, `PdfService`
- Services are pure TypeScript — no Vue dependencies
- Independently testable
- Called by the Feature Layer; calls Lib adapters for external systems

Business logic must **never** live inside:

- Vue components
- Composables
- Utils
- Lib

### External Adapter Layer (`app/lib/`)

- **Exclusively** wrappers and adapters around external systems
- Subdirectories: `vision/`, `ocr/`, `pdf/`, `storage/`
- Each integration is isolated — **no generic `ai/` folder**
- Different AI capabilities (Vision, OCR, LLM, Embeddings) remain separated
- Lib adapters are called exclusively by Services
- Adapters translate external API shapes; they do not contain business rules

### Infrastructure

- Database ( PostgreSQL via Supabase + Prisma ) — Sprint 2 Slice 1
- File storage, authentication providers — Sprint 2 Slice 2+
- Prisma client singleton: `app/lib/db/prisma.client.ts` ( server-only )
- Prisma 7 uses `@prisma/adapter-pg` + `pg` via `app/lib/db/create-prisma-client.ts`
- Connection string: `DATABASE_URL` in `.env` ( Supabase direct URI )
- Development seed: `pnpm db:seed` — see `docs/infrastructure/SEED_STRATEGY.md`
- Supabase Auth via `app/lib/auth/` adapter — only layer that talks to Supabase Auth
- Session: HTTP-only cookies; `AuthorizationService` in `app/services/auth/`
- Route protection: SSR + client via `app/middleware/auth.global.ts` (see `docs/infrastructure/AUTH_SECURITY.md`)
- Company onboarding: SSR + client via `app/middleware/company.global.ts`; `useCurrentCompany()` → `/api/companies/current`
- Auth rate limiting: `server/lib/rate-limit/` (in-memory, replaceable)
- Company layer: `CompanyService` → repositories → `app/lib/company/` Prisma adapters (Slice 3)
- Tenant isolation (Slice 4): `TenantContext` (`app/types/tenant.ts`), `server/utils/tenant-context.ts`, `TenantAuthorizationService`, tenant-scoped repositories — see `docs/infrastructure/TENANT_ISOLATION.md` and ADR 002
- Tenant permissions are **not** checked in `AuthorizationService`; use `TenantAuthorizationService` for company/tenant data
- Active company: single membership resolves automatically; multiple memberships fail closed until multi-company selector exists

---

## Configuration vs Constants

| Location         | Purpose                                          | Examples                                                |
| ---------------- | ------------------------------------------------ | ------------------------------------------------------- |
| `app/config/`    | Runtime configuration, theme, navigation, routes | `navigation.ts`, `theme.ts`, `branding.ts`, `routes.ts` |
| `app/constants/` | Immutable application-wide constants             | `DEFAULT_LANGUAGE`, `SUPPORTED_LANGUAGES`               |

Configuration is environment-aware and may change. Constants are fixed application rules.

---

## Composables

- App-wide UI state only (e.g. navigation open/closed)
- Read configuration from `app/config/` — never hardcode values
- **Never contain business logic**

---

## Utils

- Pure, side-effect-free helper functions
- No Vue imports, no external SDK wrappers
- Example: `cn.ts` for class name merging
- External integrations belong in `app/lib/`, not here

---

## Types

- Split by domain in `app/types/` — no catch-all `index.ts`
- Feature-specific types live in `app/features/<feature>/types/`

---

## Accessibility

Mandatory for every UI component:

- Semantic HTML
- Keyboard navigation
- Visible focus states
- Appropriate ARIA attributes
- WCAG AA compliance where applicable

---

## Sprint 1 Status

Sprint 1 establishes the frontend foundation:

- Nuxt 4 + TypeScript strict + Tailwind CSS
- UI component library with accessibility
- Responsive layout and navigation
- Placeholder pages (login, dashboard)
- Error pages (404, 500)
- PWA support
- `app/services/` and `app/lib/` exist as architectural placeholders
- `app/constants/` holds application-wide constants

Authentication, database, and business services are deferred to Sprint 2+.

## Sprint 2 Slice 2 Status ( Authentication )

- Supabase Auth behind `AuthAdapter` / `AuthRepository` / `AuthorizationService`
- Login, signup, logout, forgot password, reset password, session refresh
- HTTP-only cookie session with automatic token refresh
- Protected routes via global middleware
- Composables: `useAuth`, `useSession`, `useCurrentUser`

## Sprint 2 Slice 3 Status ( Company foundation )

- Company domain, repositories, Prisma adapters, onboarding and settings UI
- `POST /api/companies`, `GET/PATCH /api/companies/current`
- `useCurrentCompany()` composable and `company.global.ts` middleware

## Sprint 2 Slice 8 Status ( Inspection Attachments )

- `InspectionAttachment` model with exactly-one-owner (inspection / area / surface)
- Supabase Storage private bucket; signed upload/download URLs; tenant-safe paths
- Upload flow: create-upload → client PUT → complete-upload
- API: list/upload/complete under inspection; get/patch/archive/restore/signed-url on attachment
- Permissions: `inspection_attachment:*` (FIELD: no archive/restore)
- UI: attachment panels on inspection editor (inspection, area, surface levels)
- E2E in-memory storage for tests; no AI/OCR
- See `docs/architecture/SLICE_8_VALIDATION_REPORT.md`

## Sprint 2 Slice 7 Status ( Inspections / Werkopname )

- Inspection aggregate: Inspection → Area → Surface → Deduction with geometry-only calculations
- Status: DRAFT / READY / REOPENED; archive via `archivedAt`; optimistic `version` concurrency
- API: 20 fine-grained routes under `/api/projects/:projectId/inspections` and `/api/inspections/:id`
- UI: `/projects/:id/inspections`, `/projects/:id/inspections/new`, `/inspections/:id` (Dutch copy)
- Permissions: `inspection:*` (FIELD: no reopen/archive/restore)
- Explicit save per mutation; no autosave
- See `docs/architecture/SLICE_7_VALIDATION_REPORT.md`, ADR 004, ADR 005

## Sprint 2 Slice 6 Status ( Projects )

- Full project domain with status lifecycle, reference numbering, tenant-scoped repository
- API: list/create/get/update/status/archive/restore + customer project list
- UI: `/projects`, `/projects/new`, `/projects/[id]`, customer detail project section
- Permissions: `project:*` integrated with `TenantAuthorizationService`
- Reference: `PRJ-{YYYY}-{NNNNNN}` via `project_reference_counters` (ADR 003)
- See `docs/architecture/SLICE_6_VALIDATION_REPORT.md` and `docs/adr/003-project-reference-numbering.md`

## Sprint 2 Slice 5 Status ( Customers )

- Full customer domain with PRIVATE/BUSINESS types, validation, tenant-scoped repository
- API: list/create/get/update/archive/restore with search, pagination, archived filter
- UI: `/customers`, `/customers/new`, `/customers/[id]` with Dutch copy
- Permissions: `customer:*` integrated with `TenantAuthorizationService`
- See `docs/architecture/ENTITY_OWNERSHIP.md` and `docs/architecture/SLICE_5_VALIDATION_REPORT.md`

## Sprint 2 Slice 4 Status ( Multi-tenancy )

- `TenantContext` — server-resolved, immutable, per-request on `event.context.tenant`
- `TenantAuthorizationService` — fail-closed permissions (`company:*`, `tenant:data:*`)
- Tenant-scoped `CompanyRepository`; advisory lock for concurrent onboarding
- `server/middleware/tenant.ts` + `server/utils/tenant-context.ts`
- Application-layer isolation (ADR 002); RLS deferred until proven for Prisma runtime role
- See `docs/infrastructure/TENANT_ISOLATION.md` and `docs/architecture/SLICE_4_VALIDATION_REPORT.md`

## Sprint 1.5 Status (Hardening)

Sprint 1.5 makes the Sprint 1 foundation production-ready without adding product features:

- Feature components registered via Nuxt `components` config
- `@nuxtjs/i18n` with Dutch (default) and English locale files
- Theme consolidated: `app/config/theme.ts` → `tailwind.config.ts` → Tailwind utilities
- Navigation split: authenticated nav (dashboard) vs public nav (login via direct URL)
- `useNavigation` uses SSR-safe `useState` instead of module singleton
- Dead UI components removed (Badge, Skeleton, LoadingOverlay, ErrorAlert)
- GitHub Actions CI: lint, format, build, unit tests, Playwright E2E
- `DEFINITION_OF_DONE.md` populated
- `.env.example` and `.nvmrc` (Node 22) added

---

## Core Principles

- Thin pages
- Fat feature modules
- Dumb UI components
- Reusable design system
- Mobile first
- Long-term maintainability over short-term speed
- Accessibility is mandatory
