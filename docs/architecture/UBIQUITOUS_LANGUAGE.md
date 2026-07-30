# Ubiquitous Language — Qeezy

Version: 1.0  
Last Updated: 2026-07-29  
Status: Official — pending approval before Sprint 2 implementation  
Companion: [TERMINOLOGY.md](./TERMINOLOGY.md) ( Dutch UI translations )

---

## Purpose

This document defines the **official business language of Qeezy** — the vocabulary used in:

- Architecture and design discussions
- Internal documentation
- API and database naming ( English )
- Service layer and domain logic
- AI and engineering communication

It is **not** a programming guide. It is the shared language the entire company uses to mean the same thing.

**Rule:** If a concept is not defined here, it is not official. Propose additions through product/architecture review.

---

## Language policy

| Audience | Language |
|----------|----------|
| Developers, APIs, database, architecture docs | **English** ( this document ) |
| Painters using Qeezy | **Natural Dutch** ( see TERMINOLOGY.md ) |

Painters must **never** see internal English terms in the product UI.

---

## Core business rules

These rules are non-negotiable across all implementations:

1. **A Detection is not a Measurement.** Detection identifies *what might exist* in a photo. Measurement states *how much* in business units **after Confirmation**.

2. **An Estimate is not a Measurement.** An Estimate is an unconfirmed quantity or value. A Measurement exists only after Confirmation ( or equivalent professional sign-off ).

3. **An Observation is unconfirmed information.** It may come from AI or a professional — a condition, element, or risk seen but not yet promoted to trusted data.

4. **A Confirmation converts Observations and Estimates into trusted business data** ( Measurements, confirmed counts, acknowledged Risks ). Only confirmed data drives Calculations without an explicit *Estimate* label on the Quotation.

5. **Only confirmed Measurements may be used for Calculations as facts.** Estimates may appear in draft Calculations and on Quotations only when clearly labelled as unconfirmed.

6. **Calculations produce Quotations.** The calculation is internal arithmetic; the quotation is the client-facing commercial document.

7. **Quotations never modify historical Inspections.** Sending Quotation v2 does not rewrite what was recorded on site.

8. **Manual decisions always override AI.** Manual Override is a first-class concept, not an error state.

9. **AI assists. Professionals decide.** AI Suggestions never finalize prices, scope, or PDF content without Approval.

10. **History is immutable.** Past Quotation Versions and Inspection records are append-only for audit purposes.

11. **Every piece of business data must have an Origin.** No value, Observation, Estimate, or Measurement exists without a recorded source ( see **Origin** ).

---

## Concept definitions

Each entry follows the same structure: definition, purpose, what it is not, relationships, lifecycle, future extensibility, notes.

---

### Company

| Field | Value |
|-------|-------|
| **Internal name** | `Company` |
| **Definition** | A trade business that uses Qeezy as a tenant. Owns all commercial data for its organisation. |
| **Purpose** | Boundary for data isolation, defaults, branding, and team membership. |
| **What it is NOT** | A Customer. Not a single User. Not a Project. |
| **Relationships** | Has many Users ( via Membership ), Customers, Projects, Rate Cards, Templates, Company Settings. |
| **Lifecycle** | Created at signup → active → suspended ( billing ) → deleted ( soft ). |
| **Future extensibility** | Multi-branch companies, franchise groups, white-label branding per region. |
| **Notes** | One painter firm = one Company in Sprint 2. |

---

### User

| Field | Value |
|-------|-------|
| **Internal name** | `User` |
| **Definition** | A person who logs into Qeezy on behalf of a Company. |
| **Purpose** | Authentication identity and accountability for Actions ( photos, confirmations, approvals ). |
| **What it is NOT** | A Customer. Not the client receiving the Quotation. |
| **Relationships** | Belongs to one or more Companies via Membership; has one Role per Company. |
| **Lifecycle** | Invited or self-registers → active → deactivated. |
| **Future extensibility** | SSO, multi-company users, external accountants ( read-only ). |
| **Notes** | Solo painters are Users with Owner role. |

---

### Role

| Field | Value |
|-------|-------|
| **Internal name** | `Role` |
| **Definition** | A named bundle of Permissions within a Company ( e.g. Owner, Estimator, Field ). |
| **Purpose** | Least-privilege access without complicating solo use. |
| **What it is NOT** | A job title on the construction site. Not a Customer type. |
| **Relationships** | Assigned to User via Membership; grants Permissions. |
| **Lifecycle** | Static enum in Sprint 2; configurable roles later. |
| **Future extensibility** | Custom roles per Company. |
| **Notes** | Hidden in UI until second User joins ( product rule ). |

---

### Permission

| Field | Value |
|-------|-------|
| **Internal name** | `Permission` |
| **Definition** | A single authorised action ( e.g. view margins, approve quotation, upload photos ). |
| **Purpose** | Fine-grained control for teams. |
| **What it is NOT** | A UI screen. Not a business rule. |
| **Relationships** | Granted by Role; checked before Actions. |
| **Lifecycle** | Defined by platform; assigned via Role. |
| **Future extensibility** | Per-project permission overrides. |
| **Notes** | Field role: photos yes, prices no. |

---

### Company Settings

| Field | Value |
|-------|-------|
| **Internal name** | `CompanySettings` |
| **Definition** | Persistent configuration for a Company: identity, defaults, templates, and commercial rules. |
| **Purpose** | Seed new Projects and Quotations with company-specific norms. |
| **What it is NOT** | Project-specific scope. Not a Quotation. |
| **Relationships** | Owned by Company; feeds Rate Card, Templates, default Markup, VAT behaviour. |
| **Lifecycle** | Edited occasionally; versioned for audit on major changes. |
| **Future extensibility** | Trade-specific setting packs ( painting vs. plastering ). |
| **Notes** | Setup once, tweak rarely. |

---

### Customer

| Field | Value |
|-------|-------|
| **Internal name** | `Customer` |
| **Definition** | The primary commercial relationship record in Qeezy — the party the Company quotes and invoices ( individual, household, VvE, or organisation ). |
| **Purpose** | Long-lived identity across multiple Projects; anchor for communication and history. |
| **What it is NOT** | The Company using Qeezy. Not necessarily the person met on site ( see Contact Person ). Not the Project. |
| **Relationships** | Belongs to Company; has many Projects; may have one or more Contact Persons; may differ from Client on a specific Quotation. |
| **Lifecycle** | Created minimal ( name + phone ) → enriched over time → archived. |
| **Future extensibility** | Customer types ( private, VvE, commercial ), merge duplicates, credit terms. |
| **Notes** | Primary business term — retained across all verticals. Dutch UI: **Klant** ( see TERMINOLOGY ). |

---

### Client

| Field | Value |
|-------|-------|
| **Internal name** | `Client` |
| **Definition** | The party named as recipient on a specific Quotation or commercial document — who the offer is addressed to. |
| **Purpose** | Separate billing/addressee from Customer when they differ ( e.g. Customer = VvE, Client = managing agent on this quote ). |
| **What it is NOT** | A duplicate CRM concept when Customer and Client are the same party. Not Contact Person ( individual only ). |
| **Relationships** | On Quotation; usually references Customer; may override name/address for this document only. |
| **Lifecycle** | Set per Quotation → snapshotted on Quotation Version. |
| **Future extensibility** | Multiple clients per Customer ( departments ). |
| **Notes** | When unchanged, Client defaults from Customer — no extra UI step in typical flow. |

---

### Contact Person

| Field | Value |
|-------|-------|
| **Internal name** | `ContactPerson` |
| **Definition** | An individual human linked to a Customer — site contact, decision-maker, or administrator. |
| **Purpose** | Record who was present at Inspection, who to call, without conflating person and organisation. |
| **What it is NOT** | The Customer record itself ( unless private individual Customer ). Not a Qeezy User. |
| **Relationships** | Belongs to Customer; referenced on Project or Inspection ( " spoken with … " ). |
| **Lifecycle** | Added to Customer → referenced on Projects → optional archive. |
| **Future extensibility** | Multiple contacts with roles ( technical, financial ). |
| **Notes** | Private homeowner: Customer and Contact Person may collapse to one person. |

---

### Project

| Field | Value |
|-------|-------|
| **Internal name** | `Project` |
| **Definition** | The primary job container — one scoped body of work at a property or site, from first inspection through quotation and ( later ) execution, invoicing, and closure. |
| **Purpose** | Single lifecycle entity across trades and phases; outlives any one Quotation. |
| **What it is NOT** | A Quotation. Not an Invoice. Not synonymous with " quote request " only. |
| **Relationships** | Belongs to Company and Customer; has Inspection(s), Calculation(s), Quotation(s), Attachments; future: work orders, invoices. |
| **Lifecycle** | Draft → inspecting → pricing → quoted → won / lost → in progress → completed / cancelled. |
| **Future extensibility** | Multi-phase projects, multi-trade projects, sub-projects, cross-vertical templates. |
| **Notes** | **Project** is the canonical term in English and Dutch UI — not replaced by job-specific synonyms ( see TERMINOLOGY ). |

---

### Site Visit

| Field | Value |
|-------|-------|
| **Internal name** | `SiteVisit` |
| **Definition** | The physical act of attending the property to assess scope — the real-world event. |
| **Purpose** | Anchor Inspection in time and place; distinguish " I was there Tuesday " from later desk work. |
| **What it is NOT** | The digital record alone. Not optional for full exterior quotes in typical workflow. |
| **Relationships** | Initiates or bounds an Inspection; associated with User who attended. |
| **Lifecycle** | Planned ( informal ) → in progress → completed on site. |
| **Future extensibility** | Calendar integration, GPS check-in. |
| **Notes** | May be implicit in Sprint 2 ( Inspection start time = visit ). Explicit entity if multi-visit jobs grow. |

---

### Inspection

| Field | Value |
|-------|-------|
| **Internal name** | `Inspection` |
| **Definition** | The digital record of site evidence: photos, observations, checklist answers, and visit coverage. |
| **Purpose** | Preserve what was seen, not seen, and noted before pricing. |
| **What it is NOT** | A Quotation. Not a Calculation. Immutable once Quotation is approved ( append-only additions allowed as new Inspection revision — see History ). |
| **Relationships** | Belongs to Project; contains Photos, Observations, Detections, Estimates, Measurements, SiteAreas. |
| **Lifecycle** | Open on site → complete ( painter marks done ) → locked when Quotation approved ( no silent edits ). |
| **Future extensibility** | Re-inspection visits, drone attachments, moisture meter readings. |
| **Notes** | One primary Inspection per Project in Sprint 2; re-visits as Inspection v2 later. |

---

### Site Area

| Field | Value |
|-------|-------|
| **Internal name** | `SiteArea` |
| **Definition** | Abstract spatial grouping within an Inspection — either exterior ( Elevation ) or interior ( Room ). |
| **Purpose** | Organise photos and counts without forcing survey-grade hierarchy. |
| **What it is NOT** | A Measurement. Not a Calculation Item. |
| **Relationships** | Parent of Elevation or Room; has Photos, visit status ( visited / not visited ). |
| **Lifecycle** | Created during Inspection → visited or marked not visited → referenced in Confirmations. |
| **Future extensibility** | Other trade areas ( roof plane, floor zone ). |
| **Notes** | Parent concept for Elevation and Room; avoids duplicate logic. |

---

### Elevation

| Field | Value |
|-------|-------|
| **Internal name** | `Elevation` |
| **Definition** | An exterior Site Area representing one side of the building ( front, rear, left, right ). |
| **Purpose** | Match how painters walk the building and count kozijnen per side. |
| **What it is NOT** | A Room. Not a Facade Measurement until confirmed. |
| **Relationships** | Subtype of SiteArea; has Photos, Observations, Detections, visit status. |
| **Lifecycle** | Selected during photo capture → visited or **not visited** → counts confirmed per Elevation. |
| **Future extensibility** | Named elevations ( north, street-side ), multi-building sites. |
| **Notes** | **Not visited** must flow to Exclusion on Quotation. |

---

### Room

| Field | Value |
|-------|-------|
| **Internal name** | `Room` |
| **Definition** | An interior Site Area ( kitchen, hall, bedroom ). |
| **Purpose** | Group interior photos and measurements per space. |
| **What it is NOT** | An Elevation. Not a floor plan. |
| **Relationships** | Subtype of SiteArea; same as Elevation for Photos and Observations. |
| **Lifecycle** | Same as Elevation. |
| **Future extensibility** | Floor level property, room templates. |
| **Notes** | Interior projects may use Rooms only, no Elevations. |

---

### Photo

| Field | Value |
|-------|-------|
| **Internal name** | `Photo` |
| **Definition** | A captured or uploaded image attached to an Inspection, linked to a Site Area. |
| **Purpose** | Visual evidence for review, AI analysis, and dispute resolution. |
| **What it is NOT** | A Detection. Not proof of Measurement accuracy. |
| **Relationships** | Belongs to Inspection and SiteArea; may have Observations and Detections; may be Attachment on Quotation PDF appendix ( optional ). |
| **Lifecycle** | Captured ( offline OK ) → uploaded → analysed → archived. |
| **Future extensibility** | Video clips, 360°, reference scale markers. |
| **Notes** | EXIF and timestamp preserved; GPS when available. |

---

### Observation

| Field | Value |
|-------|-------|
| **Internal name** | `Observation` |
| **Definition** | An unconfirmed record of something seen or inferred — by AI or by a professional — about conditions, elements, scope, or risk. |
| **Purpose** | Capture evidence and judgement before it becomes an Estimate, Measurement, or Quotation text. |
| **What it is NOT** | A free-form note only ( though it may include text ). Not a Confirmation. Not a Measurement. Not client-facing until curated. |
| **Relationships** | Attached to Photo, SiteArea, or Inspection; has Origin and Confidence; may precede Detection, Estimate, or Risk. |
| **Lifecycle** | Created → reviewed → confirmed ( promotes to Estimate/Measurement/Risk ) or dismissed. |
| **Future extensibility** | Structured observation types, voice-to-text. |
| **Notes** | Substrate grade A/B/C is an Observation until confirmed. Human and AI Observations use the same concept. |

---

### Origin

| Field | Value |
|-------|-------|
| **Internal name** | `Origin` |
| **Definition** | The recorded source of a piece of business data — mandatory metadata on Observations, Estimates, Measurements, Calculation Items, and other domain values. |
| **Purpose** | Auditability, trust, and correct UI labelling ( " where did this number come from? " ). |
| **What it is NOT** | Confidence ( certainty ). Not a User id alone — Origin is the *class* of source. |
| **Relationships** | Required on all business data objects; pairs with Confidence where applicable. |
| **Lifecycle** | Set at creation; immutable ( corrections create new values with new Origin via Override ). |
| **Future extensibility** | Additional origins per integration ( e.g. `Supplier`, `BAG` ). |
| **Notes** | Standard values: **AI**, **Painter**, **Customer**, **Imported**, **Historical**, **Manual**. |

**Origin values:**

| Value | Meaning |
|-------|---------|
| `AI` | Produced or suggested by machine learning / vision |
| `Painter` | Entered or affirmed by a professional User on site or at desk |
| `Customer` | Provided by the client ( phone, email, conversation ) |
| `Imported` | Loaded from external file or integration |
| `Historical` | Derived from a previous Project or learned company pattern |
| `Manual` | Explicit entry without AI or historical suggestion ( deliberate blank-slate input ) |

---

### Confidence

| Field | Value |
|-------|-------|
| **Internal name** | `Confidence` |
| **Definition** | A scored or banded level of certainty attached to an Observation, Estimate, Detection, or AISuggestion — regardless of whether the source is AI or human. |
| **Purpose** | Prioritise review; drive Confirmation gates; honest communication in UI. |
| **What it is NOT** | Origin. Not probability of profit. Not shown to Client on PDF by default. |
| **Relationships** | On Observations, Estimates, Detections, AISuggestions; may be set by AI or by Painter self-assessment. |
| **Lifecycle** | Set at creation or updated by User → displayed until Confirmation or Override. |
| **Future extensibility** | Calibration per trade; team-wide benchmarks. |
| **Notes** | Replaces narrow " AI Confidence only " model. Low Confidence → stronger Confirmation gate. |

---

### Detection

| Field | Value |
|-------|-------|
| **Internal name** | `Detection` |
| **Definition** | An AI-generated Observation identifying a candidate Object in a Photo ( with optional geometry ). |
| **Purpose** | Speed up counting and flag elements the painter might miss. |
| **What it is NOT** | A Measurement. Not confirmed. Not a legal claim about the property. |
| **Relationships** | Subtype of Observation; linked to Photo; aggregates to Object counts per SiteArea after Confirmation. |
| **Lifecycle** | Suggested ( async ) → accepted / corrected / rejected by User → feeds Confirmation. |
| **Future extensibility** | Trade-specific models ( tiles, roof planes ). |
| **Notes** | Always carries Confidence and Origin `AI`; never silent on Quotation. |

---

### Object

| Field | Value |
|-------|-------|
| **Internal name** | `Object` |
| **Definition** | A discrete countable element to be priced — window frame, door, gutter section. |
| **Purpose** | Support **stuks** ( piece ) pricing common in painting. |
| **What it is NOT** | A Surface ( area-based ). Not necessarily one physical item ( may represent a type count ). |
| **Relationships** | Typed as Window Frame, Door, Gutter, etc.; counted per SiteArea; sourced from confirmed Detections or manual entry. |
| **Lifecycle** | Detected or manually added → confirmed count → Calculation Item. |
| **Future extensibility** | Trade-specific object taxonomies. |
| **Notes** | Painter thinks " 12 kozijnen achter ", not " 12 Objects. " |

---

### Window Frame

| Field | Value |
|-------|-------|
| **Internal name** | `WindowFrame` |
| **Definition** | Object type: a paintable window frame set ( kozijn ). |
| **Purpose** | Default **stuks** pricing unit for exterior/interior joinery painting. |
| **What it is NOT** | Glass replacement. Not the wall Surface around it. |
| **Relationships** | Object subtype; may have size tier ( S/M/L ) in Rate Card. |
| **Lifecycle** | Counted per Elevation → confirmed → priced. |
| **Future extensibility** | Material ( wood, plastic ), opening type. |
| **Notes** | Most common Object in painting vertical. |

---

### Door

| Field | Value |
|-------|-------|
| **Internal name** | `Door` |
| **Definition** | Object type: a paintable door including frame if in scope. |
| **Purpose** | Separate pricing from Window Frame when rates differ. |
| **What it is NOT** | A Window Frame. Not door hardware replacement unless scoped. |
| **Relationships** | Object subtype; confirmed count per SiteArea. |
| **Lifecycle** | Same as Window Frame. |
| **Future extensibility** | Front door vs. garage door tiers. |
| **Notes** | Often fewer in count but higher prep per unit. |

---

### Facade

| Field | Value |
|-------|-------|
| **Internal name** | `Facade` |
| **Definition** | A Surface type: vertical exterior wall area measured in m². |
| **Purpose** | Primary unit for exterior wall painting calculations. |
| **What it is NOT** | The entire Elevation record. Not a Measurement until confirmed ( may exist as Estimate first ). |
| **Relationships** | Surface subtype; linked to Elevation; drives Material Usage and Labour by m². |
| **Lifecycle** | Estimated or measured → confirmed → Calculation Item. |
| **Future extensibility** | Substrate type per Facade section. |
| **Notes** | Deductions for openings applied in Calculation rules. |

---

### Gutter

| Field | Value |
|-------|-------|
| **Internal name** | `Gutter` |
| **Definition** | Object type: dakgoot or related linear exterior element, often priced in lm. |
| **Purpose** | Capture linear elements painters price separately from Facade m². |
| **What it is NOT** | Roof covering. Not Facade Surface. |
| **Relationships** | Object subtype; may use linear metres in Measurement. |
| **Lifecycle** | Detected or manual → confirmed lm or stuks → Calculation Item. |
| **Future extensibility** | Downpipe as related Object. |
| **Notes** | High prep-to-area ratio. |

---

### Roof Edge

| Field | Value |
|-------|-------|
| **Internal name** | `RoofEdge` |
| **Definition** | Object/Surface type: boeideel, fascia, or roofline trim — typically linear metres. |
| **Purpose** | Price detail work that m² wall rates undercount. |
| **What it is NOT** | The roof surface itself. Not Scaffolding. |
| **Relationships** | Often linked to Elevation top boundary; Object or linear Surface. |
| **Lifecycle** | Same as Gutter. |
| **Future extensibility** | Complex profiles as labour multiplier. |
| **Notes** | Frequently missed in quick quotes — AI flag value. |

---

### Surface

| Field | Value |
|-------|-------|
| **Internal name** | `Surface` |
| **Definition** | A paintable area measured in m² ( or derived units ) — walls, ceilings, facades. |
| **Purpose** | Drive area-based Material Usage and Labour. |
| **What it is NOT** | An Object ( stuks ). Not a Measurement until confirmed ( may exist as Estimate first ). |
| **Relationships** | Supertype of Facade, interior Wall, Ceiling; has Estimates and confirmed Measurements. |
| **Lifecycle** | Estimated → confirmed → used in Calculation. |
| **Future extensibility** | Floor area for other trades. |
| **Notes** | Photo-derived m² must enter as Estimate with Origin `AI` until Confirmation. |

---

### Estimate

| Field | Value |
|-------|-------|
| **Internal name** | `Estimate` |
| **Definition** | An unconfirmed quantity or value in business units ( m², lm, stuks, hours, € ) attached to an Object, Surface, or Calculation line — not yet promoted to a Measurement. |
| **Purpose** | Hold suggested or provisional numbers separately from confirmed facts; support draft Calculations and labelled Quotation lines. |
| **What it is NOT** | A Measurement. Not a final price. Not implicitly trusted because it appears in the app. |
| **Relationships** | Belongs to Inspection or Calculation draft; has Origin and Confidence; promoted to Measurement by Confirmation. |
| **Lifecycle** | Created ( AI, Historical, Manual, etc. ) → reviewed → confirmed → becomes Measurement OR remains Estimate on Quotation with explicit label. |
| **Future extensibility** | Estimate ranges ( min/max ); bulk confirm per Elevation. |
| **Notes** | **Estimate** is the canonical term — preferred over vague " estimated measurement " wording. |

---

### Measurement

| Field | Value |
|-------|-------|
| **Internal name** | `Measurement` |
| **Definition** | A **confirmed** quantity in business units ( m², lm, stuks, hours ) attached to an Object or Surface — trusted for Calculation. |
| **Purpose** | Quantify scope for Calculation as professional fact. |
| **What it is NOT** | An Estimate. Not a Detection. Not the final client price. |
| **Relationships** | Born from Confirmation of an Estimate or direct professional entry with Origin `Painter`; feeds Calculation Items; carries Origin. |
| **Lifecycle** | Created via Confirmation → may be overridden ( new Origin via Manual Override ) → locked in Calculation/Quotation snapshot. |
| **Future extensibility** | Import from laser measure devices. |
| **Notes** | If it is not confirmed, it is an **Estimate** — not a Measurement. |

---

### Confirmation

| Field | Value |
|-------|-------|
| **Internal name** | `Confirmation` |
| **Definition** | A deliberate professional act that promotes Observations and Estimates into trusted data ( Measurements, confirmed counts, acknowledged Risks ). |
| **Purpose** | Legal and commercial accountability — the painter stood behind this number. |
| **What it is NOT** | Passive save. Not AI auto-accept. Not Approval of Quotation. |
| **Relationships** | Created by User; targets counts, measurements, checklist items, risks. |
| **Lifecycle** | Requested by system at gates → performed by User → immutable record with timestamp. |
| **Future extensibility** | Partial confirmations per Elevation. |
| **Notes** | " 12 kozijnen klopt " is a Confirmation. |

---

### Material

| Field | Value |
|-------|-------|
| **Internal name** | `Material` |
| **Definition** | A catalogued product ( paint, primer, filler, tape ) with commercial properties. |
| **Purpose** | Standardise names, spread rates, pack sizes, and unit costs. |
| **What it is NOT** | Material Usage on a specific Project. Not Labour. |
| **Relationships** | Defined in Company catalog; referenced by Material Usage and Paint System. |
| **Lifecycle** | Added to catalog → active → price updated → retired. |
| **Future extensibility** | Supplier integration, SKU sync. |
| **Notes** | Company-scoped; brands differ per Company. |

---

### Paint System

| Field | Value |
|-------|-------|
| **Internal name** | `PaintSystem` |
| **Definition** | An ordered set of coats ( Primer, Top Coat, etc. ) specified for a scope. |
| **Purpose** | Drive coat count, product compatibility, and Material Usage. |
| **What it is NOT** | A single Material. Not guessable from one photo alone. |
| **Relationships** | Composes Materials; applied to Surfaces or Objects in Calculation. |
| **Lifecycle** | Selected or assumed → confirmed → snapshot on Quotation. |
| **Future extensibility** | Manufacturer prescribed systems, monument-compliant systems. |
| **Notes** | Unknown system → Assumption on Quotation. |

---

### Primer

| Field | Value |
|-------|-------|
| **Internal name** | `Primer` |
| **Definition** | A Material coat applied for adhesion or sealing before Top Coat. |
| **Purpose** | Material Usage and labour for first-coat work. |
| **What it is NOT** | Top Coat. Not Preparation labour alone. |
| **Relationships** | Part of Paint System; affects spread rate and coat count. |
| **Lifecycle** | Specified in Calculation → appears in Quotation scope text. |
| **Future extensibility** | Stain-blocking specialty primers. |
| **Notes** | System identification often requires site probe, not photo. |

---

### Top Coat

| Field | Value |
|-------|-------|
| **Internal name** | `TopCoat` |
| **Definition** | The visible finish coat Material in a Paint System. |
| **Purpose** | Primary material cost and specification on Quotation. |
| **What it is NOT** | Primer. Not necessarily the only finish coat ( may be 2× ). |
| **Relationships** | Part of Paint System; drives colour specification on Quotation. |
| **Lifecycle** | Same as Primer. |
| **Future extensibility** | Decorative finishes. |
| **Notes** | Client-facing specification often names Top Coat brand. |

---

### Material Usage

| Field | Value |
|-------|-------|
| **Internal name** | `MaterialUsage` |
| **Definition** | Computed or overridden quantity of Material for a Project Calculation ( liters, stuks, kg ). |
| **Purpose** | Translate confirmed Surfaces and Paint System into purchase quantities with Waste Factor and pack rounding. |
| **What it is NOT** | Stock inventory. Not automatic truth from AI. |
| **Relationships** | Derived from Measurement + Material + spread rate; appears on Calculation Items. |
| **Lifecycle** | Calculated → overridden → snapshotted on Quotation. |
| **Future extensibility** | Order generation to supplier. |
| **Notes** | Painter may round packs differently — Manual Override allowed. |

---

### Preparation

| Field | Value |
|-------|-------|
| **Internal name** | `Preparation` |
| **Definition** | Labour and minor materials for substrate work before coating — sanding, filling, cleaning, masking. |
| **Purpose** | Capture margin-critical work that m² rates alone hide. |
| **What it is NOT** | Repair ( structural ). Not Scaffolding. |
| **Relationships** | Driven by substrate grade Observation, confirmed; expressed as hours or multiplier on Labour. |
| **Lifecycle** | Estimated from checklist → confirmed → Calculation Item. |
| **Future extensibility** | Prep task libraries. |
| **Notes** | Almost always requires manual professional judgement. |

---

### Repair

| Field | Value |
|-------|-------|
| **Internal name** | `Repair` |
| **Definition** | Structural or significant substrate correction — wood rot replacement, putty renewal, masonry fix. |
| **Purpose** | Separate commercial section so scope disputes are visible. |
| **What it is NOT** | Preparation ( light ). Not included silently in m² rate without Assumption. |
| **Relationships** | Calculation section ( e.g. Repair / Houtreparatie ); linked to Risk ( rot ). |
| **Lifecycle** | Allowance, fixed price, or **n.t.b.** → confirmed exclusion or line → Quotation. |
| **Future extensibility** | Subcontractor Repair quotes. |
| **Notes** | Extent rarely known from photos — Exclusion or allowance common. |

---

### Scaffolding

| Field | Value |
|-------|-------|
| **Internal name** | `Scaffolding` |
| **Definition** | Access equipment and related costs — ladder sufficient vs. steiger, rental, permits. |
| **Purpose** | Capture large cost block exterior jobs depend on. |
| **What it is NOT** | Labour. Not optional on high work without explicit Exclusion. |
| **Relationships** | Own Calculation section; Observation from site checklist; forced Confirmation gate on exterior. |
| **Lifecycle** | Decided on site → line item or Exclusion → Quotation. |
| **Future extensibility** | Subcontractor scaffold quotes, permit tracking. |
| **Notes** | Missing scaffold line = classic underquote. |

---

### Labour

| Field | Value |
|-------|-------|
| **Internal name** | `Labour` |
| **Definition** | Human work effort applied to the Project, expressed in hours or derived from productivity rates. |
| **Purpose** | Convert scope to labour cost before Markup and VAT. |
| **What it is NOT** | Material. Not Scaffolding rental ( usually separate ). |
| **Relationships** | Uses Labour Rate; tied to Calculation Items and Preparation multipliers. |
| **Lifecycle** | Estimated → overridden → snapshotted. |
| **Future extensibility** | Crew size, skill grades. |
| **Notes** | Prep hours resist full automation. |

---

### Labour Rate

| Field | Value |
|-------|-------|
| **Internal name** | `LabourRate` |
| **Definition** | Company price per hour ( or all-in productivity €/m² ) for Labour. |
| **Purpose** | Consistent pricing from Company Settings and Rate Card. |
| **What it is NOT** | The hours themselves. Not client-visible unless painter chooses breakdown. |
| **Relationships** | Part of Rate Card; applied in Calculation. |
| **Lifecycle** | Updated in Company Settings; existing draft Projects may use locked or current per policy. |
| **Future extensibility** | Role-based rates, overtime rules. |
| **Notes** | Varies widely between Companies — never global default in UI. |

---

### Calculation

| Field | Value |
|-------|-------|
| **Internal name** | `Calculation` |
| **Definition** | The internal arithmetic model of a Project's price — sections, quantities, rates, totals. |
| **Purpose** | Single source of truth for numbers before client-facing wording. |
| **What it is NOT** | The Quotation PDF. Not an Inspection. Contains no unconfirmed Detections directly. |
| **Relationships** | Built from confirmed Measurements and explicitly labelled Estimates, Rate Card, Price Rules; produces Quotation snapshot. |
| **Lifecycle** | Draft → ready → snapshotted into Quotation Version → draft again on revision. |
| **Future extensibility** | Multi-currency, scenario comparisons. |
| **Notes** | Sections: Paint Work, Scaffolding, Repair, Other ( product validation ). |

---

### Calculation Item

| Field | Value |
|-------|-------|
| **Internal name** | `CalculationItem` |
| **Definition** | One line in a Calculation — description, quantity, unit, rate, subtotal, section. |
| **Purpose** | Editable row the painter recognises from Excel quotes. |
| **What it is NOT** | A Detection. Not immutable after Quotation sent ( new Version instead ). |
| **Relationships** | Belongs to Calculation; maps to Objects, Surfaces, Labour, Material Usage. |
| **Lifecycle** | Added → edited → overridden → snapshotted. |
| **Future extensibility** | Nested items, bundles. |
| **Notes** | Unit explicit: m², stuks, lm, uur, forfait. |

---

### Rate Card

| Field | Value |
|-------|-------|
| **Internal name** | `RateCard` |
| **Definition** | Company catalogue of default rates — €/m², €/stuk tiers, hourly, scaffold week. |
| **Purpose** | Seed Calculation Items so painters start from their norms, not zero. |
| **What it is NOT** | A Quotation. Not a Price Rule ( conditional logic ). |
| **Relationships** | Owned by Company; referenced when building Calculation. |
| **Lifecycle** | Maintained in Company Settings; learn-suggested updates optional later. |
| **Future extensibility** | Trade-specific rate cards. |
| **Notes** | Painter's " way of quoting " codified. |

---

### Price Rule

| Field | Value |
|-------|-------|
| **Internal name** | `PriceRule` |
| **Definition** | A conditional business rule adjusting Calculation ( e.g. monument +20% labour, substrate C ×1.5 prep ). |
| **Purpose** | Encode company expertise beyond flat rates. |
| **What it is NOT** | AI. Not a Calculation Item itself — may generate or adjust items. |
| **Relationships** | Part of Company Settings; applied during Calculation build. |
| **Lifecycle** | Authored by owner → active → applied with audit trail. |
| **Future extensibility** | Rule engine, trade packs. |
| **Notes** | Aligns with DOMAIN_MODEL `Rule` entity. |

---

### Markup

| Field | Value |
|-------|-------|
| **Internal name** | `Markup` |
| **Definition** | Percentage or fixed amount added to cost ( usually Material ) for margin. |
| **Purpose** | Company-specific profit on materials and optionally labour. |
| **What it is NOT** | VAT. Not Waste Factor. |
| **Relationships** | Company Settings; applied in Calculation totals. |
| **Lifecycle** | Configured per Company; may warn below minimum margin. |
| **Future extensibility** | Category-specific markups. |
| **Notes** | Some painters embed margin in labour rate instead — product allows both. |

---

### Waste Factor

| Field | Value |
|-------|-------|
| **Internal name** | `WasteFactor` |
| **Definition** | Percentage added to theoretical Material Usage for spill, cutting, and porosity. |
| **Purpose** | Realistic material ordering. |
| **What it is NOT** | Markup. Not prep multiplier. |
| **Relationships** | Applied in Material Usage calculation; Company default overridable per Project. |
| **Lifecycle** | Default in Company Settings → override per Calculation. |
| **Future extensibility** | Per-material waste profiles. |
| **Notes** | Typically 5–15% for paint; varies by Company. |

---

### Travel Cost

| Field | Value |
|-------|-------|
| **Internal name** | `TravelCost` |
| **Definition** | Charge for mobilisation — voorrijkosten, km, or zone flat fee. |
| **Purpose** | Recover cost small or distant jobs ignore at painter's expense. |
| **What it is NOT** | Scaffolding. Not Labour on site. |
| **Relationships** | Calculation Item in Other section; Company default in Rate Card. |
| **Lifecycle** | Auto-suggested from distance optional later → confirmed → Quotation. |
| **Future extensibility** | Zone maps, parking fees. |
| **Notes** | Some Companies absorb travel on large jobs — Price Rule may zero it. |

---

### VAT

| Field | Value |
|-------|-------|
| **Internal name** | `VAT` |
| **Definition** | BTW applied per Dutch rules — rate, inclusive/exclusive display, reverse charge flag. |
| **Purpose** | Legal correctness on Quotation. |
| **What it is NOT** | Markup. Not optional on client PDF. |
| **Relationships** | Applied to Quotation totals; default from Company Settings and Customer type. |
| **Lifecycle** | Selected at Quotation → confirmed at Approval gate → snapshotted. |
| **Future extensibility** | BE/DE tax regimes for expansion. |
| **Notes** | Forced Confirmation before PDF. |

---

### Assumption

| Field | Value |
|-------|-------|
| **Internal name** | `Assumption` |
| **Definition** | A stated condition presumed true for the Quotation to hold ( substrate sound, rooms empty ). |
| **Purpose** | Limit liability and align client expectations. |
| **What it is NOT** | Marketing text. Not an Exclusion ( what is out ) but what is assumed in. |
| **Relationships** | Library in Company Settings; copied to Quotation; requires Approval gate. |
| **Lifecycle** | Template → edited per Quotation → locked in Quotation Version. |
| **Future extensibility** | Conditional assumptions by job type. |
| **Notes** | Mandatory scroll + confirm before send. |

---

### Exclusion

| Field | Value |
|-------|-------|
| **Internal name** | `Exclusion` |
| **Definition** | Explicit statement of what is **not** included in scope or price. |
| **Purpose** | Prevent " I thought that was included " disputes. |
| **What it is NOT** | An Assumption. Not a Risk flag ( internal ) unless copied to client text. |
| **Relationships** | Library in Company Settings; includes not-visited Elevations, rot n.t.b., permits. |
| **Lifecycle** | Same as Assumption; auto-suggested from Inspection gaps. |
| **Future extensibility** | Standard packs for exterior/interior. |
| **Notes** | **Not visited** Elevation → auto Exclusion candidate. |

---

### Risk

| Field | Value |
|-------|-------|
| **Internal name** | `Risk` |
| **Definition** | Internal flag that scope, substrate, or access may cause cost or callback — moisture, rot, lead, height. |
| **Purpose** | Drive questions, Exclusions, and Repair allowances before Quotation. |
| **What it is NOT** | Client-facing unless promoted to Exclusion or Assumption text. |
| **Relationships** | From Observations, Detections, checklist; resolved via Confirmation or Exclusion. |
| **Lifecycle** | Raised → acknowledged by User → mitigated in Calculation or Exclusion. |
| **Future extensibility** | Risk scoring models. |
| **Notes** | AI may suggest Risk; never silent on PDF. |

---

### Quotation

| Field | Value |
|-------|-------|
| **Internal name** | `Quotation` |
| **Definition** | The client-facing commercial offer — scope text, Assumptions, Exclusions, price, validity, terms. |
| **Purpose** | The document that wins or loses the job. |
| **What it is NOT** | A Calculation spreadsheet export alone. Not an Invoice. Not mutable after Version sent without new Version. |
| **Relationships** | Belongs to Project; snapshots Calculation; has Quotation Versions and PDF; has Quotation Status. |
| **Lifecycle** | Draft → pending approval → approved → sent → superseded / accepted / rejected. |
| **Future extensibility** | E-signature, client portal acceptance. |
| **Notes** | DOMAIN_MODEL `Quote` aliases to Quotation — use Quotation in new work. |

---

### Quotation Version

| Field | Value |
|-------|-------|
| **Internal name** | `QuotationVersion` |
| **Definition** | An immutable snapshot of a Quotation at send time ( e.g. v1, v2 ). |
| **Purpose** | Audit trail when client compares email threads. |
| **What it is NOT** | A living draft. Not editable after creation. |
| **Relationships** | Belongs to Quotation; has PDF; references Calculation snapshot. |
| **Lifecycle** | Created at Approval → sent → archived permanently. |
| **Future extensibility** | Diff between versions for internal view. |
| **Notes** | Footer: offertenummer + version + date. |

---

### Quotation Status

| Field | Value |
|-------|-------|
| **Internal name** | `QuotationStatus` |
| **Definition** | Pipeline state of the commercial outcome — draft, sent, won, lost, expired. |
| **Purpose** | Dashboard filtering for office roles; optional for solo painters. |
| **What it is NOT** | Inspection status. Not payment status. |
| **Relationships** | On Quotation / Project. |
| **Lifecycle** | Transitions on user action or expiry date. |
| **Future extensibility** | CRM integration, follow-up reminders. |
| **Notes** | Low priority for solo UI; keep simple. |

---

### PDF

| Field | Value |
|-------|-------|
| **Internal name** | `PDF` |
| **Definition** | Rendered document output of an approved Quotation Version. |
| **Purpose** | What the client receives via email or WhatsApp. |
| **What it is NOT** | The editable Quotation. Not generated offline in Sprint 2 ( requires sync ). |
| **Relationships** | One per Quotation Version; stored as Attachment. |
| **Lifecycle** | Generated at Approval → stored → shared → retained per retention policy. |
| **Future extensibility** | Branded templates, annex photo pages. |
| **Notes** | Requires online sync for legal consistency. |

---

### AI Suggestion

| Field | Value |
|-------|-------|
| **Internal name** | `AISuggestion` |
| **Definition** | Any AI-produced candidate value or flag — Detection, Risk, gap question, draft text, or proposed Estimate. |
| **Purpose** | Accelerate work under human supervision. |
| **What it is NOT** | Confirmed data. Not Approval. |
| **Relationships** | May become Observation, Detection, or Estimate after review; has Origin `AI` and Confidence. |
| **Lifecycle** | Generated → shown with Confidence → accepted, edited, or rejected. |
| **Future extensibility** | Trade-specific suggestion types. |
| **Notes** | Labelled **Voorstel** in Dutch UI — never " resultaat. " |

---

### Manual Override

| Field | Value |
|-------|-------|
| **Internal name** | `ManualOverride` |
| **Definition** | Explicit human replacement of any system- or AI-derived value. |
| **Purpose** | Enshrine professional judgement; audit trail of changes. |
| **What it is NOT** | An error correction only — overrides are normal workflow. |
| **Relationships** | On Measurement, Calculation Item, Material Usage, text fields. |
| **Lifecycle** | Recorded with user and timestamp; preserved in History. |
| **Future extensibility** | Override reason codes. |
| **Notes** | Never prompt " are you sure " for every edit — only at commitment gates. |

---

### Approval

| Field | Value |
|-------|-------|
| **Internal name** | `Approval` |
| **Definition** | Formal sign-off before a Quotation Version or PDF is sent — includes Assumptions read, totals reviewed. |
| **Purpose** | Ensure no client-facing document leaves without deliberate human consent. |
| **What it is NOT** | Confirmation of counts ( earlier gate ). Not AI acceptance. |
| **Relationships** | Gates PDF generation; recorded on Quotation Version. |
| **Lifecycle** | Required once per Version → immutable after. |
| **Future extensibility** | Two-person approval for large firms. |
| **Notes** | Checkbox on Assumptions is part of Approval. |

---

### History

| Field | Value |
|-------|-------|
| **Internal name** | `History` |
| **Definition** | Append-only audit log of Actions — confirmations, overrides, versions sent. |
| **Purpose** | Disputes, internal accountability, learning defaults. |
| **What it is NOT** | Editable timeline. Not shown to client by default. |
| **Relationships** | Spans Project, Inspection, Quotation. |
| **Lifecycle** | Events appended forever ( soft-delete project hides, does not erase ). |
| **Future extensibility** | Export for legal discovery. |
| **Notes** | Quotation Version is the primary client-visible history artifact. |

---

### Attachment

| Field | Value |
|-------|-------|
| **Internal name** | `Attachment` |
| **Definition** | A stored file linked to Project or Quotation — PDF, photo export, imported document. |
| **Purpose** | Retain evidence and outputs beyond live editing views. |
| **What it is NOT** | A live Photo in Inspection ( though PDF may reference photos ). |
| **Relationships** | Belongs to Project or Quotation Version. |
| **Lifecycle** | Uploaded or generated → stored → downloaded. |
| **Future extensibility** | Client-uploaded files, VvE spec PDFs. |
| **Notes** | PDF is subtype of Attachment. |

---

### Template

| Field | Value |
|-------|-------|
| **Internal name** | `Template` |
| **Definition** | Reusable text or structure — Assumption paragraphs, Exclusion blocks, Quotation layout, Calculation section shells. |
| **Purpose** | Speed and consistency without retyping legal boilerplate. |
| **What it is NOT** | A live Quotation. Not a Rate Card ( numbers ). |
| **Relationships** | Stored in Company Settings; applied when creating Quotation. |
| **Lifecycle** | Edited in settings → inserted → customised per job. |
| **Future extensibility** | Trade template packs, community templates. |
| **Notes** | Learning which paragraphs painter keeps/deletes feeds template defaults. |

---

## Concept map

```
Company
├── CompanySettings
│   ├── RateCard
│   ├── PriceRule
│   ├── Template (Assumption / Exclusion / PDF layout)
│   └── Material (catalog)
│
├── User ── Membership ── Role ── Permission
│
├── Customer
│   └── ContactPerson
│
└── Project
    ├── SiteVisit (event, may be implicit)
    │
    ├── Inspection
    │   ├── SiteArea
    │   │   ├── Elevation (exterior)
    │   │   └── Room (interior)
    │   │
    │   ├── Photo
    │   │   ├── Observation (+ Origin, Confidence)
    │   │   └── Detection (AI Observation)
    │   │       └── AISuggestion
    │   │
    │   ├── Estimate (+ Origin, Confidence)
    │   ├── Confirmation → Measurement (+ Origin)
    │   └── Risk (internal)
    │
    ├── Calculation
    │   ├── CalculationItem (sections)
    │   │   ├── Surface → Facade, ceiling, wall…
    │   │   ├── Object → WindowFrame, Door, Gutter, RoofEdge
    │   │   ├── Labour (+ Preparation)
    │   │   ├── MaterialUsage (+ WasteFactor, Markup)
    │   │   ├── Scaffolding
    │   │   ├── Repair
    │   │   └── TravelCost
    │   └── VAT arithmetic
    │
    └── Quotation
        ├── Client (addressee, may default from Customer)
        ├── Assumption
        ├── Exclusion
        ├── QuotationStatus
        ├── Approval
        ├── QuotationVersion (immutable)
        │   └── PDF (Attachment)
        └── History (audit)
```

---

## Data trust flow

```
Photo / site input
  → Observation / Detection (Origin, Confidence — unconfirmed)
    → Estimate (Origin, Confidence — unconfirmed quantity)
      → Confirmation (by Painter)
        → Measurement (confirmed quantity, Origin)
          → Calculation / CalculationItem
            → Quotation (draft)
              ├── Client (+ Customer)
              → Approval
                → QuotationVersion + PDF
```

**Manual Override** may enter at Estimate, Measurement, or Calculation stage, always recording new Origin.

**Every node carries Origin.** Confidence applies until Confirmation.

---

## Alignment with DOMAIN_MODEL.md

| DOMAIN_MODEL term | Ubiquitous Language | Note |
|-------------------|---------------------|------|
| Quote | **Quotation** | Prefer Quotation in new docs and APIs |
| Rule | **PriceRule** | More explicit |
| Inspection | Inspection | Aligned |
| Detection | Detection | Aligned; now subtype of Observation |
| — | **Observation** | New explicit layer |
| — | **Estimate** | Unconfirmed quantity; separate from Measurement |
| — | **Origin** | Mandatory on all business data |
| — | **Confidence** | Replaces AI-only confidence |
| — | **Client / ContactPerson** | Distinct from Customer where needed |
| — | **Confirmation** | New explicit gate |
| — | **SiteArea / Elevation / Room** | Spatial model refined |
| — | **QuotationVersion** | Versioning explicit |

DOMAIN_MODEL.md should be updated after approval to reference this document.

---

## Final review — language document

### Duplicated concepts resolved

| Was overlapping | Resolution |
|-----------------|------------|
| Quote vs Quotation | **Quotation** is official; Quote deprecated |
| Rule vs Price Rule | **PriceRule** for conditional logic; Rate Card for flat rates |
| Area vs Elevation vs Room | **SiteArea** parent; Elevation and Room are subtypes |
| Detection vs Observation | **Detection** is AI Observation; Observation is supertype |
| Estimate vs Measurement | **Estimate** unconfirmed; **Measurement** confirmed only |
| Customer vs Client vs Contact Person | **Customer** CRM; **Client** quote addressee; **ContactPerson** individual |
| Inspection vs Site Visit | **SiteVisit** = physical event; **Inspection** = digital record |

### Missing concepts added

- **SiteArea**, **Confirmation**, **QuotationVersion**, **Approval**, **Risk**, **AISuggestion**
- **Estimate** vs **Measurement** ( confirmed vs unconfirmed )
- **Origin** and **Confidence** on all business data
- **Surface** vs **Object** distinction for m² vs stuks
- **Client**, **ContactPerson** alongside **Customer**
- **Paint System**, **Primer**, **TopCoat** as compositional concepts

### Proposed improvements ( for approval )

1. **Update DOMAIN_MODEL.md** to reference Ubiquitous Language and rename Quote → Quotation.
2. **Add `Origin` enum** and **`Confidence` scale** in implementation glossary when planning starts.
3. **Document `QuickQuotation` path** as a Project creation mode, not a separate entity.
4. **Clarify `Membership`** as join entity between User and Company when implementation planning begins.

### Revision history

| Date | Change |
|------|--------|
| 2026-07-29 | Initial release |
| 2026-07-29 | Rev 2: Project retained; Customer/Client/ContactPerson; Estimate; Origin; Confidence |

---

## Approval

| Item | Status |
|------|--------|
| UBIQUITOUS_LANGUAGE.md | Approved ( rev 2 pending final sign-off ) |
| TERMINOLOGY.md | Approved ( rev 2 pending final sign-off ) |
| Implementation | Blocked until both approved |

---

## Related documents

- [TERMINOLOGY.md](./TERMINOLOGY.md)
- [DOMAIN_MODEL.md](./DOMAIN_MODEL.md)
- [../product/PRODUCT_VALIDATION.md](../product/PRODUCT_VALIDATION.md)
- [../product/SPRINT_2_PRODUCT_DESIGN.md](../product/SPRINT_2_PRODUCT_DESIGN.md)
