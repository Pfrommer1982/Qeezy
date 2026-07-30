# Sprint 2 — Product Design

Version: 1.0  
Last Updated: 2026-07-29  
Status: Draft — pending approval before implementation planning  
Depends on: [PAINTER_WORKFLOW.md](./PAINTER_WORKFLOW.md)

---

## Document purpose

This describes **what Qeezy is as a product** for Sprint 2 and the foundation release. It does not describe databases, APIs, frameworks, or code structure.

Sprint 2 delivers the first **end-to-end value loop**:

> Authenticated painter → create project → capture inspection photos → receive AI-assisted detections → review and edit calculation → generate quotation → send PDF.

---

## 1. Product goal

### Primary goal

**Reduce the time from site visit to sent quotation by at least 50%** for a typical residential exterior/interior paint job — without reducing quote quality or painter control.

### Secondary goals

- Reduce calculation errors ( m², material liters, forgotten line items )
- Improve quote professionalism ( consistent scope, assumptions, exclusions )
- Build a reusable inspection record per project ( photos linked to elements )
- Establish Qeezy as a **visual estimation platform** — painting first, other trades later

### Non-goals ( Sprint 2 )

- Invoicing and payment collection
- Job scheduling / workforce management
- Automatic quote sending without painter approval
- Fully autonomous pricing with no human review
- Consumer-facing self-service quoting ( B2C portal )
- Integration with supplier ordering systems

---

## 2. User personas

### Persona A — Jan, owner-operator painter

| Attribute | Detail |
|-----------|--------|
| Company size | 1–3 employees |
| Age | 35–55 |
| Tech comfort | WhatsApp fluent, Excel tolerates, hates " complicated software " |
| Typical job | Residential exterior, €3.000–€15.000 |
| Pain | Evening quote admin after 10-hour site day |
| Success | Quote sent same evening, client says " professional " |
| Fear | Software makes wrong numbers; looking amateur to client |

### Persona B — Linda, office manager / estimator

| Attribute | Detail |
|-----------|--------|
| Company size | 5–20 employees |
| Role | Quotes, admin, sometimes no site visit |
| Pain | Chasing painters for photos and notes; inconsistent quote format |
| Success | Standardized quotes, searchable project history |
| Fear | Duplicated work; painters bypassing system |

### Persona C — Marco, field painter ( employee )

| Attribute | Detail |
|-----------|--------|
| Role | Takes photos on site, basic notes |
| Pain | Doesn't want pricing responsibility |
| Success | Quick photo upload, done |
| Fear | Being blamed for wrong estimate |

### Persona D — Client ( homeowner ) — secondary

| Attribute | Detail |
|-----------|--------|
| Interaction | Receives PDF, may ask questions |
| Pain | Wants clarity, fair price, no surprises |
| Sprint 2 role | **No login** — passive recipient only |

---

## 3. User stories

### Authentication & company

- As an **owner**, I want to create a company account so my quotes show my business details.
- As an **owner**, I want to invite employees so they can upload photos without seeing my margins.
- As a **user**, I want to log in on my phone at a job site and stay logged in securely.
- As an **owner**, I want to log out on a shared tablet to protect company data.

### Customers & projects

- As a **painter**, I want to create a project linked to a customer and address so all photos and quotes stay together.
- As a **painter**, I want to see all active projects on a dashboard so I know what needs quoting.
- As a **painter**, I want to mark project status ( draft / quoted / won / lost ) so my pipeline is clear.

### Inspection & photos

- As a **painter on site**, I want to take or upload photos per elevation/room so nothing is forgotten.
- As a **painter**, I want photos grouped by area ( front façade, kitchen ) so the client and I stay oriented.
- As a **painter**, I want to add a short voice or text note per photo when my hands are dirty.

### AI-assisted detection ( assistive, not decisive )

- As a **painter**, I want the system to suggest what it sees ( windows, doors, wall areas ) so I count faster.
- As a **painter**, I want confidence shown per suggestion so I know what to double-check.
- As a **painter**, I want to add, remove, or correct detections because the AI will miss dormers and hidden sides.

### Calculation

- As a **painter**, I want m² and material quantities calculated from my confirmed measurements so I don't use Excel.
- As a **painter**, I want to override any number because prep on site beats any algorithm.
- As a **painter**, I want company default rates ( €/m², hourly rate ) pre-filled so quoting is consistent.

### Quotation

- As a **painter**, I want a client-ready PDF with scope, price, and terms so I look professional.
- As a **painter**, I want to preview before download/send because mistakes are embarrassing.
- As a **painter**, I want to duplicate a past quote for similar jobs to save time.

### Questions & gaps

- As a **painter**, I want the system to ask me missing questions ( scaffolding? occupied? ) before I finalize so I don't forget exclusions.

---

## 4. Complete customer journey

The **customer ( homeowner )** does not use Qeezy in Sprint 2.

| Stage | Customer experience | Qeezy role |
|-------|---------------------|------------|
| 1. Need | Notices peeling paint, asks neighbour for referral | None |
| 2. Contact | Calls/WhatsApps painter, sends maybe 2 phone photos | None |
| 3. Site visit | Walks property with painter, discusses scope & timing | None ( painter may use Qeezy on phone ) |
| 4. Waiting | Expects quote " this week " | Painter builds quote in Qeezy |
| 5. Receives quote | PDF via email/WhatsApp | PDF generated by Qeezy |
| 6. Questions | " Is the garage included? " | Painter revises in Qeezy |
| 7. Decision | Accepts or chooses competitor | Painter updates project status |
| 8. Work | Job executed ( out of Sprint 2 scope ) | — |
| 9. Payment | Invoice ( out of scope ) | — |

**Design rule:** Customer touchpoints are **PDF and email** only in Sprint 2. No client portal.

---

## 5. Complete painter journey

### A. First-time setup ( once )

1. Sign up → create company ( name, address, KvK, BTW, logo optional )
2. Set defaults: hourly rate, standard material markup, quote validity days, standard exclusions template
3. Optional: invite team member

### B. New quote flow ( core loop )

1. **Dashboard** — tap " New project "
2. **Customer** — select existing or add new ( name, phone, email )
3. **Project** — address, type ( interior / exterior / both ), short description
4. **Inspection** — create inspection session
   - Add areas ( Front, Rear, Hall, etc. )
   - Capture/upload photos per area
   - Optional notes per photo
5. **Analysis** — system processes photos → suggested detections & risk flags
6. **Review** — painter confirms/edits elements, enters or confirms measurements
7. **Questions** — answer system prompts for missing info ( scaffolding, occupancy, etc. )
8. **Calculation** — line items with quantities, materials, labour, subtotals
9. **Quote** — edit client text, assumptions, exclusions, validity, total
10. **Preview PDF** → download or share
11. **Mark sent** — project status → quoted

### C. Revision flow

1. Open project → duplicate quote version or edit draft
2. Adjust scope/price → new PDF version with date

### D. Pipeline management

- Dashboard lists projects by status
- Filter: needs quote, awaiting client, won, lost

---

## 6. Screen flow

Mobile-first screen map ( logical screens, not implementation ):

```
[Login]
   ↓
[Dashboard]
   ├→ [New Project Wizard]
   │     ├→ Customer select/create
   │     ├→ Project details
   │     └→ → [Inspection]
   │
   ├→ [Project Detail]
   │     ├→ Summary tab
   │     ├→ Inspection tab → [Area Detail] → [Photo Detail]
   │     ├→ Detections tab → [Detection Review]
   │     ├→ Calculation tab → [Line Item Edit]
   │     ├→ Quote tab → [Quote Preview]
   │     └→ History ( quote versions )
   │
   ├→ [Customers List] → [Customer Detail]
   │
   └→ [Settings]
         ├→ Company profile
         ├→ Quote defaults
         ├→ Team ( owner only )
         └→ Account / logout
```

**Wizard vs. free navigation:** New users get a guided wizard for first project; experienced users jump to any tab from project detail.

---

## 7. Navigation flow

### Authenticated app ( mobile primary )

| Zone | Items |
|------|-------|
| **Primary nav** | Dashboard, Projects ( or combined ), New (+) |
| **Secondary** | Customers, Settings |
| **Contextual** | Project tabs when inside a project |

### Desktop

- Same information architecture
- Project detail uses split view: photo panel + calculation panel side by side
- More horizontal space for detection review polygons on photos

### Deep links ( future-ready )

- `/projects/:id/inspection`
- `/projects/:id/quote`

Not client-facing in Sprint 2.

---

## 8. Authentication flow

### Sign up ( owner )

1. Email + password ( or magic link — product choice at implementation )
2. Verify email
3. Create company ( required before first project )
4. Land on dashboard with empty state + " Create first project "

### Login

1. Email + password
2. Session persists on trusted device ( configurable timeout )
3. Redirect to last viewed project or dashboard

### Invite flow ( employee )

1. Owner sends invite email
2. Employee sets password, joins company
3. Role assigned: **Field** or **Estimator** or **Admin**

### Logout

- Clears session; required on shared devices

### Password reset

- Standard email reset flow

### Sprint 2 constraints

- One user belongs to **one company** ( multi-company per user deferred )
- No SSO, no Apple/Google login in Sprint 2 unless trivial via auth provider

---

## 9. Company ownership model

| Concept | Rule |
|---------|------|
| **Company** | Legal entity using Qeezy; owns all customers, projects, quotes |
| **Owner** | Created company; full rights; cannot be removed if sole owner |
| **Billing account** | Tied to company ( subscription — future ); Sprint 2 may be single-tier beta |
| **Data isolation** | Company A never sees Company B data |
| **Transfer ownership** | Sprint 2: manual support process; product UI deferred |
| **Deletion** | Owner can request company deletion; soft-delete with retention policy ( legal ) |

**Single-tenant SaaS model:** each company is a tenant boundary.

---

## 10. Roles and permissions

| Permission | Owner | Admin | Estimator | Field |
|------------|-------|-------|-----------|-------|
| Company settings | ✓ | ✓ | — | — |
| Team management | ✓ | ✓ | — | — |
| View margins/prices | ✓ | ✓ | ✓ | — |
| Create/edit projects | ✓ | ✓ | ✓ | ✓ |
| Upload photos | ✓ | ✓ | ✓ | ✓ |
| Confirm detections | ✓ | ✓ | ✓ | — |
| Edit calculation | ✓ | ✓ | ✓ | — |
| Generate/send quote PDF | ✓ | ✓ | ✓ | — |
| Delete project | ✓ | ✓ | — | — |
| View customers | ✓ | ✓ | ✓ | limited |

**Field role purpose:** site photo capture without financial exposure.

**Principle:** least privilege; small firms often use Owner-only in practice — roles must not complicate solo use.

---

## 11. High-level database entities

Conceptual entities only — aligns with [DOMAIN_MODEL.md](../architecture/DOMAIN_MODEL.md):

| Entity | Purpose |
|--------|---------|
| **User** | Login identity, name, role |
| **Company** | Tenant, branding, defaults |
| **CompanyMembership** | User ↔ Company + role |
| **Customer** | Client contact |
| **Project** | Job at address, status, type |
| **Inspection** | Site visit session |
| **Area** | Grouping within inspection ( elevation, room ) |
| **Photo** | Image file + metadata + area link |
| **Detection** | AI/human-confirmed element on photo |
| **Measurement** | Confirmed quantities ( m², stuks, lm ) |
| **Calculation** | Line items, materials, labour |
| **CalculationLine** | Single priced row |
| **Quote** | Client-facing document snapshot |
| **QuoteVersion** | Immutable PDF generations |
| **CompanyRule** | Default rates, markup, templates |
| **Material** | Product catalog entry ( company-scoped ) |

**Relationships:** Company → Users, Customers, Projects → Inspection → Areas → Photos → Detections → Measurements → Calculation → Quote.

---

## 12. External integrations

| Integration | Sprint 2 scope | Purpose |
|-------------|----------------|---------|
| **Auth provider** | Yes | Secure login, sessions |
| **Object storage** | Yes | Photo and PDF storage |
| **Vision / AI** | Yes | Detection suggestions from photos |
| **PDF generation** | Yes | Client quote document |
| **Email** | Optional / manual share | Send quote; MVP may be download + WhatsApp share |
| **Maps / address** | Nice-to-have | Address autocomplete |
| **Accounting ( Exact, Moneybird )** | No | Phase 2+ |
| **Supplier catalogs** | No | Phase 2+ |
| **Payment ( Mollie, Stripe )** | No | Future |

**Offline:** mobile photo capture queues upload when signal returns — product requirement, not optional luxury for site work.

---

## 13. Mobile-first UX

### Principles

- **Thumb zone:** primary actions bottom of screen
- **One task per screen** on mobile during inspection
- **Large touch targets** — gloves, sun glare
- **Camera-first** — open directly to capture in inspection flow
- **Progress saved automatically** — never lose site work
- **Minimal typing** — pickers, toggles, defaults; voice notes optional later
- **Works on 4G** — compress photos client-side; background upload

### Mobile vs. desktop

| Activity | Primary device |
|----------|----------------|
| Site photos | Mobile |
| Detection review | Mobile OK; desktop better for polygons |
| Calculation editing | Desktop preferred; mobile must work |
| PDF preview | Both |
| Company settings | Desktop preferred |

### Offline behaviour

- Capture photos and notes offline
- Show " pending upload " state
- Block AI analysis until photos uploaded — clear message, not error

---

## 14. Future scalability

Product architecture decisions in Sprint 2 that enable growth:

| Dimension | Scalable choice |
|-----------|-----------------|
| **Verticals** | Element types and rules are configurable per trade, not hardcoded " painter only " |
| **Detection taxonomy** | Extensible element types ( kozijn today, tegelvloer tomorrow ) |
| **Units** | m², lm, stuks, uren, kg — unit system abstracted |
| **Quote templates** | Trade-specific templates swappable per company |
| **Languages** | i18n foundation exists ( nl/en ) |
| **Multi-country** | BTW, units, regulations per locale — not Sprint 2 |
| **Client portal** | Customer entity and quote versioning prepare for future self-service status |
| **API partners** | Project/quote IDs stable for future integrations |

**Platform identity:** Qeezy = **visual estimation + quotable output**, not " paint calculator app. "

---

## 15. Risks

| Risk | Impact | Mitigation ( product ) |
|------|--------|------------------------|
| AI overconfidence | Wrong quotes, lost trust | Confidence scores, mandatory review, editable everything |
| Too many screens | Abandonment on site | Wizard + defaults; skip optional steps |
| Solo painter ignores roles | Feature feels corporate | Hide team features until invite used |
| Photo scale inaccuracy | Wrong m² | Never auto-finalize m² from photo alone; ask measure or flag estimate |
| Scope disputes | Reputation damage | Assumptions/exclusions templates prominent |
| Slow AI on site | Painter stops using | Process async; continue noting; notify when ready |
| Competitor Excel habit | No adoption | Faster than Excel on second quote; duplicate project |
| GDPR / photo privacy | Legal | Client consent note; retention policy; EU storage |
| Subscription before value | Churn | Beta pricing after proven quote sent |

---

## 16. Acceptance criteria ( Sprint 2 product )

Sprint 2 is **product-complete** when a real painter can:

1. Register, create company, and log in on mobile and desktop
2. Create customer + project with address
3. Run inspection: add areas, capture 10+ photos, add notes
4. Receive AI detection suggestions with visible confidence
5. Confirm, edit, or reject detections and enter measurements
6. Answer gap-filling questions before calculation
7. See calculation line items with editable quantities and prices
8. Generate quote with scope, assumptions, exclusions, total, validity
9. Preview and download PDF with company branding
10. View project on dashboard with correct status
11. Revise quote and produce new PDF version
12. Complete flow without support documentation for a typical exterior job

**Quality bar:**

- Painter retains edit control on every calculated field
- No quote PDF without explicit painter confirmation step
- Empty and error states guide next action in Dutch
- Field role can upload photos but cannot see prices

---

## Related documents

- [PAINTER_WORKFLOW.md](./PAINTER_WORKFLOW.md) — domain research
- [SPRINT_2_PRODUCT_CRITIQUE.md](./SPRINT_2_PRODUCT_CRITIQUE.md) — self-review from contractor perspective
- [PRODUCT_ROADMAP.md](./PRODUCT_ROADMAP.md) — multi-phase platform evolution

---

**Next step:** Approval of this product design → Sprint 2 implementation plan ( separate document, not started ).

---

## Appendix A — Revisions from product critique

The following changes from [SPRINT_2_PRODUCT_CRITIQUE.md](./SPRINT_2_PRODUCT_CRITIQUE.md) are **incorporated into this design** pending approval:

| Priority | Revision |
|----------|----------|
| **Must** | Mobile uses a **linear step flow** ( Photos → Review → Price → Send ) as default; tabs remain on desktop |
| **Must** | **Mandatory assumptions/exclusions confirmation** before PDF generation |
| **Must** | All quantities show **estimated vs. verified** state; photo-derived values never silently finalize |
| **Must** | Calculation structured in **sections**: Schilderwerk, Steigerwerk, Houtreparatie, Overig |
| **Must** | Line items declare **unit explicitly** ( m², stuks, lm, uren ) with trade-sensible defaults |
| **Should** | **Quick quote** path without full inspection for small jobs |
| **Should** | **Copy project** prominent on dashboard and wizard |
| **Should** | **Solo mode** — team/roles hidden until second user invited |
| **Should** | Detection review **inline on photos**, not only separate screen |
| **Should** | AI analysis **async** with clear expectation; manual entry always available in parallel |

If any revision is rejected during approval, note it explicitly before implementation planning begins.
