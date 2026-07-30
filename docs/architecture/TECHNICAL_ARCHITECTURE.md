# Technical Architecture — Sprint 2A

Version: 1.1  
Last Updated: 2026-07-29  
Status: Approved — refinements applied; Sprint 2B planning may proceed  
Depends on: [UBIQUITOUS_LANGUAGE.md](./UBIQUITOUS_LANGUAGE.md), [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md), [../product/SPRINT_2_PRODUCT_DESIGN.md](../product/SPRINT_2_PRODUCT_DESIGN.md)

---

## Document purpose

This document defines **how Qeezy is built** to support the approved business model. It describes architectural style, services, adapters, ownership, events, dependencies, and cross-cutting concerns.

It does **not** define:

- Database schemas or Prisma models
- API route signatures
- Vue components
- Infrastructure-as-code
- Implementation tasks

Those follow in Sprint 2B ( implementation planning ) after approval of this document.

---

## 1. Overall architecture

### Architectural style

Qeezy uses a **layered modular monolith** with **hexagonal ( ports & adapters ) boundaries** for external systems.

```
┌─────────────────────────────────────────────────────────────────┐
│                     Presentation (Nuxt / PWA)                      │
│              pages · layouts · features · composables              │
└───────────────────────────────┬─────────────────────────────────┘
                                │ calls only
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Domain Service Layer                        │
│         pure TypeScript · tenant-aware · event-emitting          │
└───────────────────────────────┬─────────────────────────────────┘
                                │ calls only
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                   External Adapter Layer (lib/)                    │
│      vision · storage · pdf · email · auth · maps · payments     │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│              Infrastructure (Supabase · R2 · providers)            │
└─────────────────────────────────────────────────────────────────┘
```

**Companion pattern on the client:** **Offline-first capture** with a local **sync queue** that replays to server services when connectivity returns. The offline layer is a presentation/infrastructure concern — business rules remain on the server.

### Why this style was chosen

| Factor | Decision |
|--------|----------|
| Team size & stage | Solo/small team — operational simplicity of one deployable unit beats microservices overhead |
| Domain complexity | Rich rules ( Origin, Estimate vs Measurement, Confirmation gates ) need a cohesive service layer, not scattered handlers |
| AI variability | Provider swaps and failure modes require adapter isolation without splitting the monolith |
| Existing codebase | Sprint 1 Nuxt shell + `app/services/` + `app/lib/` already match this shape |
| Testability | Pure TypeScript services test without browser; adapters mock at ports |
| Trade expansion | Core platform industry-agnostic; trade behaviour in isolated **Trade Modules** ( future ) |
| Pricing complexity | **CalculationService** ( quantities ) separated from **PricingEngine** ( commercial rules ) |
| Gradual rollout | **Feature flags** per company gate new behaviour without branching business logic |

### How it supports future growth

| Growth dimension | Mechanism |
|------------------|-----------|
| More features in painting | New feature modules + services; same monolith |
| New trades ( painting, roofing, glazing, flooring, solar, … ) | **Trade Modules** plug into core via defined ports; see §10 |
| Higher load | Stateless Nitro handlers scale horizontally; async AI jobs; CDN for media |
| More integrations | New adapter under `app/lib/<provider>/`; services unchanged |
| Native apps later | Same REST/event API; replace PWA shell |
| Microservices ( if ever ) | Services already bounded — candidate extract: Vision worker, PDF worker |

**Explicit non-goal for Sprint 2:** microservices, event sourcing as primary store, GraphQL.

---

## 2. Domain services

All services live in `app/services/`, organised by domain. Each service:

- Is **pure TypeScript** ( no Vue imports )
- Receives **tenant context** (`companyId`, `userId`, role permissions )
- Emits **domain events** ( see §5 )
- Enforces **Origin** on all created business data
- Never calls another service’s internal helpers — only public service methods

### Service catalogue

#### Tenant & access

| Service | Responsibilities | Boundaries |
|---------|------------------|------------|
| **CompanyService** | Company CRUD, Company Settings, branding defaults, trade profile | Does not manage Users directly; delegates to MembershipService |
| **MembershipService** | User ↔ Company links, invites, role assignment | Does not authenticate; reads identity from session |
| **AuthorizationService** | Permission checks for every mutating operation | Stateless policy engine; no business data ownership |

#### CRM & project shell

| Service | Responsibilities | Boundaries |
|---------|------------------|------------|
| **CustomerService** | Customer CRUD, deduplication hints | Does not own Projects; referenced by id |
| **ContactPersonService** | Contact persons under Customer | Does not send communications |
| **ProjectService** | Project lifecycle, status transitions, copy-project | Does not calculate prices; orchestrates Inspection/Quotation ids |

#### Site evidence

| Service | Responsibilities | Boundaries |
|---------|------------------|------------|
| **InspectionService** | Inspection open/complete/lock, site checklist, elevation visit status | Does not run AI; delegates photo registration to PhotoService |
| **PhotoService** | Photo metadata, SiteArea linkage, upload orchestration | Does not store bytes — delegates to StorageAdapter; triggers async vision jobs |
| **SiteAreaService** | Elevations, Rooms, not-visited flags | Structural only; no pricing |

#### Observation → trusted data pipeline

| Service | Responsibilities | Boundaries |
|---------|------------------|------------|
| **ObservationService** | Create/list Observations ( human + AI ), Confidence, Origin | Does not confirm; does not calculate |
| **VisionOrchestrationService** | Schedule vision jobs, invoke `VisionPort`, map `VisionResult` → Observations/Detections | **No business rules** beyond mapping; never creates Measurements; **never exposes provider identity** to domain |
| **EstimateService** | Unconfirmed quantities; promote/dismiss; draft calculation inputs | Does not mark as Measurement |
| **ConfirmationService** | Professional sign-off; Estimate → Measurement; count confirmations | Emits ConfirmationRecorded; gates downstream Calculation |
| **MeasurementService** | Confirmed quantities only; Override audit | Refuses to create Measurement without Confirmation path |
| **RiskService** | Internal risk flags from Observations; suggest Exclusions | Does not write client PDF text directly |

#### Quantities & pricing ( separated concerns )

**CalculationService** and **PricingEngine** are distinct boundaries. Geometric and quantity logic must never apply rates, margins, or tax.

| Service | Responsibilities | Boundaries |
|---------|------------------|------------|
| **CalculationService** | Derive **quantities only** from Measurements: sections, unit totals, material consumption ( spread rates ), labour hours from rules-of-thumb; Estimate vs Measurement labelling | **No rates, no margins, no VAT, no currency**; never calls AI; never guesses prep hours from photos |
| **PricingEngine** | Apply **commercial pricing**: RateCard lookup, PriceRules, margins, markup, discounts, VAT/tax, line totals, pricing strategies; future pricing models ( tiered, subscription, dynamic ) | Consumes CalculationService output ( quantity snapshot ); deterministic; no AI |
| **RateCardService** | Company default rates ( €/m², €/stuk, hourly ) | No project-specific scope; read by PricingEngine |
| **PriceRuleService** | Conditional commercial rules ( substrate C ×1.5, monument +20% ) | Deterministic; no AI; invoked by PricingEngine |
| **MaterialCatalogService** | Materials, spread rates, pack sizes | Quantity conversion in CalculationService; unit cost lookup in PricingEngine |
| **QuotationService** | Quotation draft, Client addressee, Assumptions/Exclusions, Approval gate, Version snapshots | Does not render PDF — delegates to PdfOrchestrationService; receives priced output from PricingEngine |
| **TemplateService** | Assumption/Exclusion/PDF text templates from Company Settings | No arithmetic |

**Sprint 2 note:** Sprint 2 delivers painting quotations using both components. They may ship as co-located modules in one deployable; the **separation is mandatory** at the service boundary even if initially thin.

#### Output & comms

| Service | Responsibilities | Boundaries |
|---------|------------------|------------|
| **PdfOrchestrationService** | Build PDF payload from approved Quotation Version; call PdfAdapter; store Attachment | No price logic |
| **NotificationService** | Email send, in-app notifications ( vision ready, upload complete ) | No domain state beyond delivery status |
| **AttachmentService** | Attachment metadata and links | Storage via adapter |

#### Platform

| Service | Responsibilities | Boundaries |
|---------|------------------|------------|
| **AuditService** | Append-only History for Confirmations, Overrides, Approvals, Versions | Never updates or deletes audit rows |
| **SyncService** ( server ) | Idempotent ingestion of offline client batches | Reconciles client-generated local ids |
| **FeatureFlagService** | Resolve enabled capabilities per Company ( and optional user cohort ) | Read-only for domain services; no business rules inside flag definitions |

### Feature flags ( architectural )

Feature flags control **whether a capability is available** to a tenant — not **how** domain logic behaves once enabled.

| Principle | Rule |
|-----------|------|
| Location | Evaluated at **application boundary** ( API route, facade, presentation ) before invoking services |
| Domain purity | Services implement full logic; flags **gate entry**, never `if (flag) { different calculation }` inside CalculationService or PricingEngine |
| Scope | Per-**Company** rollout primary; global kill-switch secondary |
| Storage | Company Settings or dedicated flag store — implementation detail for Sprint 2B |
| Examples ( future ) | New vision model, beta PDF layout, second trade module, advanced pricing strategy |

**Sprint 2:** Feature-flag infrastructure is **not** in Sprint 2 scope. Architecture reserves the pattern so post-S2 capabilities can roll out without refactors.

### Service interaction pattern ( happy path )

```
ProjectService.create
  → InspectionService.start
    → PhotoService.register (per capture)
      → VisionOrchestrationService.enqueue (async)
        → ObservationService.create (Origin: AI)
          → EstimateService.create (from detections)
            → ConfirmationService.confirm (User)
              → MeasurementService.create
                → CalculationService.build (quantities)
                  → PricingEngine.price (commercial)
                    → QuotationService.prepare
                    → QuotationService.approve
                      → PdfOrchestrationService.generate
                        → NotificationService (optional)
```

Orchestration may live in a thin **Application Facade** per use case ( e.g. `CompleteInspectionUseCase` ) if individual services should not call each other directly — **facades may call multiple services; services must not form cycles.**

---

## 3. External adapters

Adapters live in `app/lib/<domain>/`. Each exposes a **narrow port interface** consumed by one orchestration service. Adapters contain **zero business rules** ( no VAT, no Confirmation, no Origin policy — services apply those after adapter returns ).

### Adapter inventory

| Adapter | Location | Sprint 2 | Consumed by | Purpose |
|---------|----------|----------|-------------|---------|
| **AuthAdapter** | `lib/auth/` | Yes | MembershipService, session middleware | Supabase Auth: login, session, JWT validation |
| **StorageAdapter** | `lib/storage/` | Yes | PhotoService, PdfOrchestrationService, AttachmentService | Cloudflare R2: presigned upload/download, object keys |
| **VisionAdapter** | `lib/vision/` | Yes | VisionOrchestrationService | Provider implementations behind a single **Vision port** ( see below ) |
| **LlmAdapter** | `lib/llm/` | Optional S2 | QuotationService ( text assist only ) | Draft scope wording — **never prices** |
| **PdfAdapter** | `lib/pdf/` | Yes | PdfOrchestrationService | Server-side PDF render ( HTML → PDF or template engine ) |
| **EmailAdapter** | `lib/email/` | Optional S2 | NotificationService | Resend: send quotation email |
| **PaymentAdapter** | `lib/payments/` | Future | BillingService ( future ) | Mollie/Stripe subscriptions |
| **MapsAdapter** | `lib/maps/` | Future | ProjectService | Address autocomplete, geocoding |
| **OcrAdapter** | `lib/ocr/` | Future | VisionOrchestrationService | Document text extraction |

### Vision port & provider anonymity

All vision providers ( OpenAI, Anthropic, local models, trade-specific models ) implement one **`VisionPort`** interface:

```
VisionPort.analyse(imageRef, context) → VisionResult
```

`VisionResult` is a **provider-neutral DTO**: detections, confidence scores, optional masks — no provider id, model name, or raw API payload in the domain layer.

| Rule | Enforcement |
|------|-------------|
| **No domain service knows the provider** | VisionOrchestrationService receives `VisionResult` only; provider selection lives in adapter registry + config |
| **Single interface** | Every provider module implements `VisionPort`; no provider-specific methods leak upward |
| **Mapping at the edge** | `VisionResultMapper` ( vision domain ) converts to Observations/Detections with Origin `AI` |
| **Observability only** | Provider/model logged in adapter layer and audit metadata — **never** exposed to UI or domain entities |
| **LlmAdapter** | Same anonymity rule: domain receives neutral text suggestions, not provider identity |

Provider routing ( cost, region, trade module ) is an **infrastructure policy** resolved before the adapter call — not a branch in ObservationService or EstimateService.

### Why adapters are isolated

| Reason | Benefit |
|--------|---------|
| Provider swap | Replace any vision provider without touching domain services or PricingEngine |
| Testing | Services unit-test with in-memory fake adapters |
| Failure containment | Vision timeout does not crash Quotation PDF path |
| Compliance | EU data residency — swap storage/auth region per adapter config |
| Cost control | Route low-confidence images to cheaper model in adapter, not in UI |
| Principle alignment | AI never in CalculationService — physically enforced by layer boundaries |

### Adapter rules

1. Adapters return **port-normalised DTOs** ( e.g. `VisionResult` ), never provider-native responses — `VisionResultMapper` produces Observations with Origin `AI`.
2. Adapters are **stateless** where possible; credentials from environment only.
3. Adapters **never write to the database** directly.
4. Adapters **never call other adapters** — orchestration service composes them.
5. Timeouts and retries are adapter concerns; **degraded results** are surfaced to services as partial success.

---

## 4. Data ownership

**Tenant root:** every business row is owned by exactly one **Company**. Cross-tenant access is forbidden at every layer.

Legend: **O** = Owner role, **A** = Admin/Estimator, **F** = Field, **S** = System ( async jobs ), **C** = Customer ( external, no login Sprint 2 )

| Concept | Owner ( write ) | May modify | Read only |
|---------|-----------------|------------|-----------|
| **Company** | O | A ( settings subset ) | All members |
| **CompanySettings** | O, A | O, A | All members |
| **User** ( self ) | User, O | User ( profile ) | Company members |
| **Membership / Role** | O | O | A |
| **Customer** | O, A | O, A, F ( minimal create ) | All members |
| **ContactPerson** | O, A | O, A, F | All members |
| **Project** | O, A, F ( create ) | O, A ( F: no price fields ) | All members |
| **Inspection** | O, A, F | O, A, F until complete; then append-only | All members |
| **SiteArea / Elevation / Room** | O, A, F | O, A, F during open Inspection | All members |
| **Photo** | O, A, F | Creator during sync; metadata lock after Inspection lock | All members |
| **Observation** | S ( AI ), O, A, F | O, A, F ( dismiss/edit before confirm ) | All members |
| **Detection** | S ( AI ) | O, A ( accept/reject ) | All members |
| **Estimate** | S, O, A | O, A ( F: no if no price permission ) | All members |
| **Confirmation** | O, A | **Immutable after create** | All members, Audit |
| **Measurement** | via Confirmation | O, A ( Override → new Origin ) | All members |
| **Risk** | S, O, A, F | O, A ( acknowledge ) | All members |
| **RateCard / PriceRule / Material** | O, A | O, A | All members |
| **Calculation** ( quantities ) | O, A | O, A | All members ( F: denied ) |
| **Pricing snapshot** ( line prices, VAT ) | O, A via PricingEngine | O, A | All members ( F: denied ) |
| **Quotation ( draft )** | O, A | O, A | All members ( F: denied ) |
| **QuotationVersion / PDF** | via Approval | **Immutable** | All members |
| **Attachment** | S, O, A | Immutable after create | All members |
| **Audit / History** | S, all services | **Append only** | O, A |
| **Templates** | O, A | O, A | All members |

### Immutability rules

| After event | Locked entities |
|-------------|-----------------|
| `InspectionCompleted` | Visit checklist, elevation visited flags ( append re-inspection later as new Inspection ) |
| `QuotationApproved` | Quotation Version, PDF, Calculation snapshot referenced |
| `ConfirmationRecorded` | Confirmation record itself |

**Quotations never modify Inspections** — enforced by service API ( no update methods on Inspection after QuotationApproved for core evidence ).

---

## 5. Event flow

Domain events are **facts that already happened**. They drive notifications, audit, async jobs, and optional future projections. Naming: past tense PascalCase.

Events carry: `eventId`, `occurredAt`, `companyId`, `actorId` ( or `system` ), `aggregateType`, `aggregateId`, `payload`, `correlationId`.

### Project & CRM events

| Event | Emitted when | Typical subscribers |
|-------|--------------|---------------------|
| `CompanyRegistered` | New tenant signup | Audit, default templates seed |
| `UserInvited` | Invite sent | NotificationService |
| `UserJoinedCompany` | Invite accepted | Audit |
| `CustomerCreated` | Customer record created | Audit |
| `CustomerUpdated` | Customer details changed | Audit |
| `ProjectCreated` | New Project | Audit, dashboard projection |
| `ProjectCopied` | Copy from existing Project | Audit |
| `ProjectStatusChanged` | draft → quoted → won/lost | Audit, notifications ( future ) |

### Inspection & media events

| Event | Emitted when | Typical subscribers |
|-------|--------------|---------------------|
| `InspectionStarted` | First site evidence session | Audit |
| `InspectionCompleted` | Painter marks opname done | VisionOrchestration ( flush ), Notification |
| `InspectionLocked` | Quotation approved locks evidence | Audit |
| `SiteAreaMarkedNotVisited` | Elevation not inspected | RiskService, Exclusion suggestions |
| `PhotoCaptured` | Client offline capture ( local ) | — ( client only ) |
| `PhotoUploaded` | Bytes in storage | VisionOrchestrationService.enqueue |
| `PhotoUploadFailed` | Storage error | Notification, retry queue |

### AI & observation events

| Event | Emitted when | Typical subscribers |
|-------|--------------|---------------------|
| `VisionJobQueued` | Photo queued for analysis | Audit |
| `VisionJobStarted` | Worker picked job | Metrics |
| `VisionCompleted` | Adapter returned results | ObservationService, Notification |
| `VisionFailed` | Adapter error/timeout | Notification, Audit ( degraded mode ) |
| `ObservationCreated` | Human or AI observation | Audit |
| `DetectionAccepted` | Painter accepts AI count | EstimateService |
| `DetectionRejected` | Painter rejects | Audit |
| `RiskRaised` | Risk flag created | QuotationService ( exclusion hint ) |

### Confirmation & measurement events

| Event | Emitted when | Typical subscribers |
|-------|--------------|---------------------|
| `EstimateCreated` | Unconfirmed quantity | Audit |
| `EstimateUpdated` | Manual edit | Audit |
| `ConfirmationRecorded` | Professional sign-off | MeasurementService, Audit |
| `MeasurementCreated` | Confirmed quantity | CalculationService ( invalidate quantity draft ) |
| `QuantitiesCalculated` | CalculationService produced quantity snapshot | PricingEngine ( invalidate price draft ) |
| `PricingApplied` | PricingEngine produced line prices and totals | QuotationService, Audit |
| `ManualOverrideApplied` | User replaced value | Audit ( required ) |

### Calculation & quotation events

| Event | Emitted when | Typical subscribers |
|-------|--------------|---------------------|
| `CalculationUpdated` | Quantity sections changed | PricingEngine, Audit |
| `PricingUpdated` | Commercial totals changed | Audit |
| `QuotationDraftSaved` | Client text/assumptions edited | Audit |
| `QuotationApprovalRequested` | User opens final gate | ValidationService |
| `QuotationApproved` | Assumptions confirmed, totals accepted | PdfOrchestration, InspectionLock |
| `QuotationPdfGenerated` | PDF in storage | AttachmentService, Notification |
| `QuotationPdfFailed` | PDF render error | Notification |
| `QuotationSent` | Marked sent / email dispatched | Audit, ProjectStatus |
| `QuotationVersionSuperseded` | New version replaces old | Audit |
| `QuotationAccepted` | Won ( manual mark Sprint 2 ) | ProjectStatus |
| `QuotationDeclined` | Lost | ProjectStatus |

### Sync events ( offline )

| Event | Emitted when | Typical subscribers |
|-------|--------------|---------------------|
| `SyncBatchReceived` | Client replayed offline queue | PhotoService, InspectionService |
| `SyncConflictDetected` | Same entity edited server+client | Notification, manual resolve UI |

### Event transport ( Sprint 2 )

- **Synchronous:** in-process event bus inside Nitro for immediate side effects ( audit, notifications )
- **Asynchronous:** database-backed job queue for Vision and PDF ( same monolith, different worker process or deferred handler )
- **Not Sprint 2:** Kafka, external message broker

---

## 6. Module dependencies

### Allowed dependency direction

```
pages / layouts
    ↓
features/*
    ↓
services/*  (+ optional application/use-cases)
    ↓
lib/* adapters
    ↓
infrastructure (Supabase client, R2 SDK — only inside lib)
```

```
composables → may call features or thin API client; NO direct lib/ or DB
components/ui → NO services, NO lib
config/constants/types → imported anywhere; NO imports from features/services
```

### Feature module map ( Sprint 2 )

| Feature module | May call services |
|----------------|-------------------|
| `features/auth` | MembershipService, CompanyService |
| `features/projects` | ProjectService, CustomerService, InspectionService |
| `features/inspection` | InspectionService, PhotoService, ObservationService, EstimateService, ConfirmationService |
| `features/calculation` | CalculationService, PricingEngine, RateCardService, MaterialCatalogService |
| `features/quotation` | QuotationService, PdfOrchestrationService, TemplateService |
| `features/settings` | CompanyService, RateCardService, TemplateService |

### Forbidden dependencies

| From | To | Reason |
|------|-----|--------|
| `lib/*` | `services/*` | Adapters must not invoke business logic |
| `lib/vision` | `lib/pdf` | No adapter-to-adapter |
| `services/calculation` or `services/pricing` | `lib/vision` or `lib/llm` | **Quantities and pricing never use AI** |
| `services/*` ( domain ) | `lib/vision/openai`, `lib/vision/anthropic`, etc. | Domain imports **VisionPort** via orchestration only — never a concrete provider |
| Domain services | Provider identity fields on entities | Observations carry Origin `AI`, not model name |
| `services/*` | `features/*` | Services must not know UI |
| `components/ui` | `services/*` | Dumb UI principle |
| `composables` | `lib/*` | No direct provider access from UI layer |
| Any layer | Prisma/client directly except via **Repository** inside services ( implementation detail ) | Single data access pattern |
| `PhotoService` | `QuotationService` | Skip layers — use events instead |

### Cross-service communication

| Allowed | Forbidden |
|---------|-----------|
| Service A calls Service B public method | Service A imports B internal utils |
| Service emits event; subscriber reacts | Circular service calls |
| Application facade orchestrates multi-service use case | Feature orchestrates 5 services with business rules inline |

---

## 7. Error strategy

### Error categories

| Category | HTTP ( API ) | User experience | Retry |
|----------|--------------|-----------------|-------|
| **Validation** | 400 | Inline field error ( Dutch ) | User fixes input |
| **Authorization** | 403 | " Geen toegang " | No |
| **Not found** | 404 | Empty state + navigation | No |
| **Conflict** | 409 | Sync conflict UI | Manual merge |
| **Rate limit** | 429 | Try later toast | Backoff |
| **Provider degraded** | 503 partial | Feature continues without AI | Auto retry ( jobs ) |
| **Invariant violation** | 422 | Business rule message | User action |

### AI failure strategy ( critical )

AI failures are **expected**, not exceptional. The product must remain usable on site with zero vision results.

| Failure | System behaviour | User message ( Dutch ) |
|---------|------------------|------------------------|
| Vision timeout | `VisionFailed` event; photo still saved | " Analyse duurt langer — u kunt doorgaan " |
| Vision provider down | Queue jobs; exponential backoff | " Qeezy kon niet analyseren — handmatig invullen " |
| Low confidence results | Observations created with Confidence `low` | " Even controleren " |
| Partial image set failed | Per-photo status | Badge on failed photos |
| LLM text assist failed | Quotation uses template only | " Tekstsuggestie niet beschikbaar " |
| Never | Block photo upload | — |
| Never | Auto-create Measurement | — |
| Never | Silent discard | — |

### Retry policy ( async jobs )

| Job | Max retries | Backoff | Dead letter |
|-----|-------------|---------|-------------|
| Vision | 3 | 30s, 2m, 10m | Manual retry button; Audit |
| PDF | 2 | 10s, 60s | Show error on Approval screen |
| Email | 3 | 1m, 5m, 30m | " Download PDF " fallback |
| Storage upload ( server ) | 5 | exponential | Client sync queue retains blob |

### Error logging

- **User-facing:** no stack traces, no provider names
- **Audit + observability:** full error code, provider, correlation id ( Sentry )
- **PII:** never log photo bytes or customer emails in error payloads

---

## 8. Offline strategy

### Must work offline ( client )

| Capability | Mechanism |
|------------|-----------|
| Open existing Project / Inspection | IndexedDB cache of last-synced metadata |
| Create Project ( minimal ) | Local id ( UUID ); sync on reconnect |
| Capture photos | Blob store + queue metadata |
| Site checklist, not-visited flags | Local state in queue |
| Observations ( Waarneming ) | Local create with Origin `Painter` |
| Estimates & manual line edits | Local draft with `syncStatus: pending` |
| View last-synced Rate Card defaults | Cached Company Settings |

### Requires connectivity

| Capability | Reason |
|------------|--------|
| Login / session refresh | Auth adapter |
| AI vision analysis | VisionAdapter |
| Final PDF generation | Server template + storage consistency |
| Email send | EmailAdapter |
| Quotation Approval ( server truth ) | Immutable version contract |
| First-time Company setup | Server tenant creation |

### Sync model

1. Client assigns **local id** to all offline creates.
2. On reconnect, **SyncService** receives ordered batch ( idempotent ).
3. Server maps local → server ids; returns mapping to client.
4. Conflicts: **last-writer-wins** for notes; **manual resolve** for conflicting Measurements on same SiteArea.
5. Photos upload via **presigned URL** when online; blob retained until `PhotoUploaded` ack.

### UX contract

- Persistent banner: " Wijzigingen worden verzonden zodra u online bent "
- Never fake AI results offline
- Queue depth visible on Inspection screen

---

## 9. Security

### Authentication

| Aspect | Approach |
|--------|----------|
| Provider | Supabase Auth ( adapter ) |
| Session | HTTP-only secure cookie via Nuxt server session |
| Token | Short-lived JWT; refresh server-side |
| Sprint 2 methods | Email + password; magic link optional |
| Future | Google, Microsoft, Apple |

### Authorization

- Every API route: **authenticate** → **resolve company context** → **AuthorizationService.check(permission)**
- Row-level: all queries filter `company_id = session.companyId`
- Field-level: Field role strips price fields at API response boundary ( not UI-only hiding )

### Multi-tenancy

| Layer | Enforcement |
|-------|-------------|
| Database | `company_id` on every tenant table; composite indexes |
| Storage | Key prefix `companies/{companyId}/...`; presigned URLs scoped |
| Jobs | Vision/PDF jobs carry companyId; workers reject mismatch |
| Audit | companyId on every event |

**No shared mutable state between tenants.** Connection pooling uses standard PostgreSQL — tenant isolation is logical, not separate databases ( Sprint 2 ). Future: shard by company size if needed.

### Audit logging

AuditService records:

- Actor ( userId or `system` )
- Origin of change
- Before/after for Measurements, quantity snapshots, pricing totals, Approvals
- AI suggestions vs accepted values ( liability trail )

Audit logs are **append-only**, company-scoped, retained per policy ( GDPR minimum necessary ).

### Additional controls

| Control | Sprint 2 |
|---------|----------|
| TLS everywhere | Yes |
| Presigned upload URLs ( time-limited ) | Yes |
| CSP headers | Yes ( Sprint 1 ) |
| Secrets in env only | Yes |
| Customer PII export/delete | Design for; full GDPR workflow Phase 2 |
| Rate limiting on auth & upload | Yes |

---

## 10. Future scalability

### Multiple AI providers

| Mechanism |
|-----------|
| Single **`VisionPort`**; all providers are interchangeable implementations |
| Provider registry in adapter layer; domain services **never** reference provider names |
| Routing policy ( cost, region, trade module ) resolves implementation **before** `VisionPort.analyse` |
| `VisionResult` normalised DTO; `VisionResultMapper` is the only upward translation |
| Feature flags ( future ) enable per-company provider or model rollout without domain changes |

### Trade modules & industry-agnostic core ( future )

The **core platform** remains industry-agnostic: Project, Inspection, Observation → Measurement → Calculation → PricingEngine → Quotation. Trade-specific behaviour ships as **isolated Trade Modules** — not forks of core services.

```
┌──────────────────────────────────────────────────────────────┐
│                     Core platform (agnostic)                    │
│  Project · Inspection · Photo · Observation · Measurement     │
│  CalculationService · PricingEngine · Quotation · Audit         │
└────────────────────────────┬─────────────────────────────────┘
                             │ implements TradeModulePort
         ┌───────────────────┼───────────────────┐
         ▼                   ▼                   ▼
   ┌───────────┐      ┌───────────┐      ┌───────────┐
   │  Painting │      │  Roofing  │      │  Glazing  │  …
   │  Module   │      │  Module   │      │  Module   │
   └───────────┘      └───────────┘      └───────────┘
```

Each **Trade Module** ( future release ) may supply:

| Port contribution | Examples |
|-------------------|----------|
| **Object taxonomy** | Elevation types, substrate classes, roof pitch categories |
| **Quantity rules** | Section templates fed to CalculationService |
| **Pricing strategies** | Strategy plugins registered with PricingEngine |
| **Vision context** | Detection labels and prompts ( via `VisionPort` config, not domain branches ) |
| **Templates** | Trade-specific Assumptions, Exclusions, PDF sections |
| **UI extensions** | Feature-specific screens under `features/trades/<trade>/` |

| Rule | Detail |
|------|--------|
| **No core forks** | Core services do not contain `if (trade === 'painting')` |
| **One active trade profile** | Company Settings selects primary module; multi-trade companies compose modules |
| **Sprint 2** | Painting behaviour lives in core paths; module extraction is a **future refactor**, not Sprint 2 scope |
| **Registration** | Trade modules register at startup via a **TradeModuleRegistry** ( implementation in Sprint 2B+ ) |

### Multiple countries

### Multiple countries

| Mechanism |
|-----------|
| Locale on Company + User |
| Tax engine abstraction behind **PricingEngine** ( NL BTW first ) |
| Legal text templates per jurisdiction in TemplateService |
| Address validation via MapsAdapter per country |

### Multiple currencies

| Mechanism |
|-----------|
| `currency` on Company Settings |
| PricingEngine uses decimal library; no floats |
| Exchange rates: future PaymentAdapter or external service — not Sprint 2 |

### Multiple languages

| Mechanism |
|-----------|
| i18n at presentation layer ( Sprint 1 foundation ) |
| PDF templates per locale |
| AI text assist prompts locale-aware via LlmAdapter |
| Domain language remains English internally |

---

## 11. Architectural risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Monolith scaling limits under heavy vision load | Medium | Async job queue; extract vision worker when metrics justify |
| Offline sync conflicts corrupt Measurements | High | Idempotent sync; conflict UI; Inspection lock rules |
| AI cost spike on photo burst | Medium | Per-company rate limits; batch vision; resize before adapter |
| Tenant leakage bug | Critical | RLS + service-layer guards + integration tests per route |
| Quantity/pricing conflation | High | CalculationService outputs quantities only; PricingEngine sole owner of money fields |
| Calculation drift if Estimate/Measurement rules bypassed | High | Single CalculationService entry; no SQL shortcuts |
| PDF/Inspection inconsistency if generated client-side | High | PDF server-only after Approval |
| Provider lock-in despite adapters | Medium | Adapter conformance tests; second provider in CI mock |
| Event bus lost on crash ( in-process ) | Medium | Persist jobs + outbox pattern for Vision/PDF before Sprint 3 scale |
| Field role price leak via API | High | Response DTO filtering + authorization tests |
| GDPR on photos of private homes | Medium | Retention policy; delete cascade; EU storage region |

---

## 12. Architecture self-review

### Strengths

1. **Aligns with product rules** — Estimate/Measurement/Confirmation/Origin have explicit service homes.
2. **AI isolation** — domain services are provider-blind; CalculationService and PricingEngine cannot call vision; enforced by dependency rules.
3. **Quantity vs price separation** — PricingEngine owns all commercial fields; audit trail can distinguish quantity changes from price changes.
4. **Sprint-appropriate scope** — monolith + adapters avoids premature distributed complexity.
5. **Offline honest** — sync queue without fake AI matches product validation.
6. **Trade-ready** — core agnostic; Trade Modules plug in via ports without redeploying platform.
7. **Rollout-ready** — feature flags gate capabilities at boundaries, keeping domain logic single-path.

### Weaknesses

| Weakness | Impact | Suggested improvement |
|----------|--------|----------------------|
| Many services for small team | Cognitive overhead | Group into **domains** folders; shared facades for inspection and quotation flows |
| In-process event bus not durable | Lost side effects on crash | Implement ** transactional outbox ** before production traffic |
| VisionOrchestration vs ObservationService boundary fuzzy | Duplicate mapping logic | Single **VisionResultMapper** owned by vision domain |
| Repository pattern unspecified | Risk of Prisma in services inconsistently | Sprint 2B: mandate Repository interfaces per aggregate |
| No explicit **BillingService** | Subscription later bolted on | Stub port in architecture now; PaymentAdapter future |
| LLM scope creep | Text assist becomes pricing | Lint/rule: LlmAdapter forbidden import in CalculationService and PricingEngine |
| PricingEngine thin in Sprint 2 | Team merges quantity + price again | Sprint 2B: enforce separate service interfaces even if co-located |
| Trade module premature extraction | Over-engineering before second trade | Keep painting in core for Sprint 2; extract when second trade starts |
| Client offline Estimate → Measurement promotion offline | Confirmation integrity | **Confirmation must be server-authoritative**; offline Estimates sync first, Confirmation UI requires online |

### Recommended revisions before implementation ( Sprint 2B )

1. Add **Repository interfaces** section to implementation plan ( not here ).
2. Define **3 application facades:** `InspectionWorkflow`, `QuotationWorkflow`, `CompanySetupWorkflow`.
3. Adopt **transactional outbox** for `VisionCompleted` and `QuotationApproved` side effects.
4. Document **RLS policies** as mandatory deliverable in infrastructure sprint.
5. Add **contract tests** per adapter with recorded fixtures.

---

## 13. Concept map ( technical view )

```
Company (tenant root)
├── CompanySettings → RateCard, PriceRule, Template, MaterialCatalog
├── Membership → User, Role, Permission
├── Customer → ContactPerson
└── Project
    ├── Inspection
    │   ├── SiteArea (Elevation | Room)
    │   ├── Photo → [StorageAdapter]
    │   ├── Observation / Detection ← [VisionAdapter]
    │   ├── Estimate (unconfirmed)
    │   ├── Confirmation → Measurement (confirmed)
    │   └── Risk
    ├── Calculation ← CalculationService (quantities)
    ├── Pricing ← PricingEngine (rates, VAT, totals)
    └── Quotation
        ├── Client (addressee)
        ├── Approval
        ├── QuotationVersion → PDF → [PdfAdapter]
        └── Attachment → [StorageAdapter]

Async: VisionJob, PdfJob, EmailJob
Audit: History (append-only)
```

---

## 14. Related documents

| Document | Relationship |
|----------|--------------|
| [UBIQUITOUS_LANGUAGE.md](./UBIQUITOUS_LANGUAGE.md) | Business terms this architecture implements |
| [TERMINOLOGY.md](./TERMINOLOGY.md) | Dutch UI — presentation layer only |
| [DOMAIN_MODEL.md](./DOMAIN_MODEL.md) | To be aligned after approval ( Quote → Quotation, etc. ) |
| [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) | High-level module view — superseded in detail by this doc |
| [TECH_STACK.md](./TECH_STACK.md) | Technology choices |
| [../PROJECT_MEMORY.md](../PROJECT_MEMORY.md) | Layer rules for codebase |

---

## 15. Approval gate

| Item | Status |
|------|--------|
| TECHNICAL_ARCHITECTURE.md v1.1 | Approved ( with v1.1 refinements ) |
| Sprint 2B implementation planning | **Unblocked** |
| Any code, schema, or API work | Blocked until Sprint 2B plan approved |

**Approval checklist:**

- [x] Layered monolith + adapters accepted
- [x] Service catalogue and boundaries accepted
- [x] Event list sufficient for Sprint 2
- [x] Offline/sync model accepted
- [x] Security & multi-tenancy approach accepted
- [x] Self-review mitigations scheduled in Sprint 2B
- [x] CalculationService / PricingEngine separation accepted ( v1.1 )
- [x] Vision provider anonymity accepted ( v1.1 )
- [x] Feature flags pattern accepted ( v1.1 )
- [x] Trade Module architecture accepted ( v1.1 )

---

**Next step after approval:** Sprint 2B — implementation plan ( repositories, API surface, schema design, sprint breakdown ). Still no code until that plan is approved.
