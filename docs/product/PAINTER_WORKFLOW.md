# Painter Workflow — Domain Research

Version: 1.0  
Last Updated: 2026-07-29  
Status: Active  
Audience: Product, design, engineering  
Perspective: Professional painting contractor (Netherlands / Benelux residential & light commercial)

---

## Purpose

This document describes how a professional painter actually prepares a quotation — not how software *should* work, but how the trade works today. Qeezy must fit this workflow or it will be ignored on site.

Qeezy is a **visual estimation platform**. Photos are the starting point, not the finish line. The painter remains the expert; the platform accelerates collection, calculation, and documentation.

---

## 1. How a professional painter prepares a quotation today

### Typical trigger

A homeowner, property manager, or contractor requests a price for interior work, exterior work, or both. The painter rarely quotes from photos alone on the first serious quote — they visit the property unless the job is trivially small and the client sends excellent documentation.

### Standard sequence

1. **Initial contact** — phone, email, WhatsApp, or referral. Client describes scope in vague terms: *"the whole house needs painting"*, *"just the windows"*, *"peeling on the south wall"*.
2. **Qualification** — painter decides if the job fits their capacity, region, and specialty (decorative vs. industrial, interior vs. façade, heritage vs. new build).
3. **Site visit (inspectie)** — almost always required for exterior and medium/large interior jobs. Duration: 30 minutes to 2 hours depending on property size and complexity.
4. **Information gathering on site** — walk-around, notes, photos, measurements, substrate assessment, access evaluation, conversation with client about expectations and budget signals.
5. **Office work** — translate site notes into m², liters, hours, materials, subcontractor needs (scaffolding, repairs), margin, and line items.
6. **Quote document** — PDF or letter with scope, exclusions, assumptions, price, validity period, and payment terms.
7. **Follow-up** — questions, negotiation, revision, acceptance or loss.

### Who does what

| Role | Typical responsibility |
|------|------------------------|
| Owner / lead painter | Site visit, final pricing, client relationship |
| Estimator (larger firms) | Measurements, calculations, draft quote |
| Apprentice / assistant | Photos, ladder work, opening windows for inspection |
| Admin | PDF formatting, sending, archiving |

In a one-person or small firm (Qeezy's primary market), **one person does steps 3–6**, often in the evening after a full workday. **Time pressure is the core pain.**

---

## 2. Information collected during a site visit

### Client & property

- Client name, phone, email, billing address
- Property address (may differ from client address)
- Property type: terraced, semi-detached, detached, apartment, commercial unit
- Year of construction (approximate) — strongly affects substrate and regulation
- Monument / protected status ( gemeentelijk / rijksmonument )
- Occupied vs. vacant — affects planning, protection of floors/furniture, speed
- Who holds the decision: owner, tenant, VvE ( homeowners' association ), property manager

### Scope clarification

- Interior, exterior, or both
- Which elements: walls, ceilings, windows (kozijnen), doors, frames, fascias ( boeidelen ), gutters ( dakgoten ), railings, garage, fence, garden house
- Colour preferences or *"same as now"*
- Finish level: standard, premium ( extra prep ), decorative techniques
- Whether client supplies paint or contractor supplies

### Substrate & condition (critical)

- Current coating system: unknown, latex, alkyd, silicate, stain, nothing
- Adhesion: sound, flaking, chalking, blistering
- Moisture signs: stains, efflorescence, green growth, soft wood
- Wood condition: rot, cracks, putty failure, glazing compound degraded
- Previous repairs visible or hidden
- Lead paint risk (pre-1970 buildings) — rarely tested on site, often assumed

### Access & logistics

- Working height — ladder sufficient or scaffolding needed
- Obstacles: bushes, parked cars, narrow path, overhead lines
- Interior: furniture, floor covering, kitchen installed, pets, children
- Parking, material delivery, waste disposal
- Neighbour considerations (shared wall, scaffolding on public land — vergunning )

### Timing & constraints

- Desired start date, deadline (e.g. before winter, before sale)
- Weather window for exterior work
- Noise / odour sensitivity
- Multiple phases (e.g. prep now, topcoat later)

### Commercial signals

- Budget indication (often avoided by client)
- Comparison quotes expected — how many competitors
- Urgency vs. price sensitivity

---

## 3. Measurements normally taken

### Exterior

| Element | How measured | Notes |
|---------|--------------|-------|
| Façade wall areas | Length × height per elevation, minus openings | Openings often deducted; sometimes measured gross then % deduction |
| Windows / doors ( kozijnen ) | Count + size category ( small / medium / large ) or L×W per unit | Painters often price per unit, not strict m² |
| Fascia / barge boards ( boeidelen ) | Linear metres ( lm ) | Profile complexity affects hours more than lm |
| Gutters ( dakgoten ) | lm | Material type matters |
| Railings, pipes, details | lm or count | High labour ratio |
| Steep roof edges | Often estimated | Frequently under-measured |

**Tools:** folding rule ( rolmaat ), laser distance meter, sometimes app-based measure from photos ( uncommon on site today ), notebook, phone photos with reference objects.

### Interior

| Element | How measured | Notes |
|---------|--------------|-------|
| Room walls | Perimeter × height minus doors/windows | Ceiling height standard assumed ( 2.50 m ) if not measured |
| Ceilings | L × W | Texture affects labour |
| Doors / frames | Count | Prep condition drives time |
| Skirting ( plinten ), coving | lm | Often forgotten in quick quotes |
| Stairs, banisters | Count / lm | Underestimated labour |

### What is often *not* measured precisely

- Small cracks and filler area — estimated as hours or lump sum
- Sanding effort — gut feel based on substrate
- Masking / protection — lump sum or % of labour
- Number of coats — rule of thumb from substrate, not measured

---

## 4. Calculations done manually

### Surface → material

- **Gross m² → net m²** — deduct openings ( rule: 15–25% for typical façades with windows; or measured )
- **Spread rate ( dekking )** — m² per liter from product datasheet, adjusted for profile ( corniche, relief brick ) and application method ( brush vs. spray )
- **Coats** — 1× primer + 2× finish typical for exterior wood; 2× for good repaint; more for colour change or poor substrate
- **Waste factor** — 5–15% depending on element and painter habit
- **Pack size rounding** — buy 2.5 L, 5 L, 10 L tins; leftover is cost or stock

### Surface → labour

- **Productivity rates** — m²/hour varies widely:
  - smooth interior wall: 8–15 m²/hour ( one coat )
  - exterior wood window: 0.5–1.5 units/hour depending on prep
  - detailed fascia: 1–3 lm/hour
- **Prep multiplier** — same surface can be 1×, 1.5×, 2×, or 3× labour vs. "good substrate"
- **Fixed allowances** — setup, cleanup, travel, client meeting

### Labour → cost

- Hourly rate ( all-in or split labour / overhead )
- Or **price per unit** ( per window, per m² façade ) from historical jobs — very common in small firms
- Material cost + markup ( 15–40% )
- Subcontractors: scaffolding, wood rot repair, lead abatement — pass-through + margin
- VAT ( BTW ), often 21% for labour+material to consumer; reverse charge scenarios for B2B

### Margin & rounding

- Target margin checked against gut feel and market
- Final price often **rounded** to psychologically clean numbers ( €4.850 instead of €4.827 )
- Competitive jobs: margin squeezed on labour, not disclosed to client

---

## 5. Assumptions often made (and rarely written down)

| Assumption | Risk if wrong |
|------------|---------------|
| Substrate is sound unless visibly bad | Massive prep overrun |
| Standard ceiling height | Wrong m² on interior |
| Two coats sufficient | Third coat needed on colour change |
| Client clears rooms | Delay, extra cost |
| Scaffolding quoted separately or included — inconsistent | Dispute at invoice |
| No hidden rot behind putty | Wood replacement not in quote |
| Weather allows exterior window in chosen month | Schedule slip |
| Old paint is not lead | Compliance and cost issue |
| m² from memory or Google Earth for remote pre-quote | Wrong price |
| Client understands "prep" vs. "paint only" | Scope dispute |

**Painters assume constantly.** Good painters know which assumptions kill margin. Qeezy must surface assumptions explicitly, not hide them.

---

## 6. Mistakes that frequently occur

### Measurement errors

- Forgetting dormers, sills ( dagkanten ), underside of overhangs
- Measuring one elevation and multiplying for whole house ( asymmetric houses )
- Confusing gross vs. net m²
- Wrong window count ( rear not walked )

### Substrate misjudgement

- Treating flaking alkyd as "just a quick sand"
- Missing moisture source — paint fails in 12 months, reputation damage
- Underestimating glazing / putty renewal on older kozijnen

### Labour underestimation

- **Prep is where quotes die** — stripping, filling, sanding, masking
- Heritage or multi-layer systems
- Occupied home — moving furniture daily

### Commercial errors

- Quote validity too long — material prices rise
- Vague exclusions — client expects inclusion
- Underpricing to win job — cash flow and quality suffer
- No deposit terms — payment risk

### Documentation errors

- Photos not linked to specific elevations or rooms
- Notes illegible or lost before office work
- Wrong client version sent

---

## 7. Where the most time is consumed

Ranked by typical small-firm pain ( site visit → quote sent ):

1. **Travel + site visit** — unavoidable, but note-taking is slow
2. **Transferring site info to office calc** — retyping measurements, finding photos
3. **Deciding prep scope** — experience-heavy, hard to automate
4. **Line-item pricing** — especially mixed units ( m² + stuks + uren )
5. **Writing quote text** — scope, exclusions, polite Dutch prose
6. **PDF formatting and sending**
7. **Revision after client questions** — *"does that include the garage?"*

**Qeezy's highest leverage:** reduce steps 2, 4, 5, and 7 — not eliminate step 3.

---

## 8. Information essential for a professional quotation

A quote that protects the painter and converts the client includes:

### Must have

- Clear **scope** — what is painted, what is not
- **Assumptions** — substrate condition unless stated otherwise, access provided, etc.
- **Price** — excl/incl BTW, breakdown optional
- **Validity period**
- **Payment terms** — deposit, milestone, final
- **Planning indication** — start window, duration estimate
- **Exclusions** — scaffolding permit, wood repair beyond X, lead, asbestos, furniture moving

### Should have

- Material specification ( brand, system ) or " equivalent "
- Number of coats
- Prep level described in plain language
- Photos or reference to inspection date
- Warranty / maintenance advice ( short )

### Professional trust signals

- Company details ( KvK, BTW )
- Insurance mention if relevant
- Previous similar work ( optional )

Without scope + assumptions + exclusions, **the quote is a liability**, not a sales tool.

---

## 9. Edge cases

### Wood rot ( houtrot )

- Often hidden until scraping starts
- Quote strategy: provisional allowance, hourly rate for repair, or exclusion with " priced after opening "
- **Cannot reliably detect extent from exterior photo alone**

### Scaffolding ( steigerwerk )

- Required above ~3 m sustained work ( practical, not only legal )
- Type: ladder, rolling tower, fixed scaffold, suspended
- Cost: rental duration × weeks, erection/dismantling, permit for public pavement
- Narrow alleys may forbid scaffold — swing stage or rope access → different trade

### Inaccessible façades

- Behind hedges, glass conservatories, locked neighbours' land
- May require phased visit or drone ( rare for small painters )
- **Photo from ground may miss upper-floor detail**

### Moisture damage

- Rising damp, leaking gutters, failed sealants
- Painting without fixing source → callback
- Stains may need anti-stain primer — extra product and coats
- **Moisture meter reading not visible in photo**

### Multiple paint systems

- Layer incompatibility ( old alkyd over new latex without primer )
- Silicate on mineral substrate vs. plastic paint
- Stain on wood vs. opaque coating — different prep and product
- **System identification from photo is unreliable** — scrape test on site or assume worst case

### Heritage / monument

- Colour approval, traditional materials, longer prep
- Often 20–40% labour uplift in experienced firms' rules

### Occupied vs. vacant

- Furniture, floor protection, daily cleanup, odour / VOC constraints
- Kitchen and bathroom — extra masking, moisture-rated products

### Colour change dark ↔ light

- Extra coats, tinted primer, coverage failure risk

### New construction vs. renovation

- New: primer choice, dust, snagging coordination
- Renovation: unknown history

### VvE ( apartment block ) jobs

- Multiple stakeholders, technical committee, fixed specs, phased access

---

## 10. What cannot realistically be extracted from photographs alone

| Information | Why photos fail |
|-------------|-----------------|
| **Exact m²** | Scale unknown unless reference object + geometry; perspective distortion |
| **Substrate adhesion** | Flaking may look minor; bond failure not visible |
| **Moisture content** | Requires meter; stains ambiguous |
| **Wood rot depth** | Surface crack ≠ structural failure extent |
| **Paint system layers** | Requires scrape/cross-section or lab |
| **Lead presence** | Requires test or building age assumption |
| **Working height safety plan** | Context of ground, slope, overhead cables |
| **Interior ceiling height** | Single room photo rarely gives scale |
| **Behind/obstructed areas** | Bushes, furniture, curtains |
| **Client expectations & budget** | Human conversation |
| **Legal access to scaffold on public land** | Administrative, not visual |
| **Exact window opening dimensions** | Foreshortening; need measure or LiDAR with skill |
| **Prep time** | Experience judgement from partial visual cues |
| **Number of coats already present** | Hidden |
| **Soundness of glazing putty** | Close-up helps but probe needed |

### What photos *can* support ( with limits )

- **Element detection** — windows, doors, fascias, gutters ( approximate count )
- **Approximate proportions** — if reference scale present ( tape measure in frame, standard brick course )
- **Visible damage flags** — peeling, cracking, staining, growth — as **risk indicators**, not quantities
- **Job context** — property type, storey count, access difficulty *indication*
- **Documentation** — what was inspected, when, for disputes

**Qeezy must never present photo-derived estimates as facts without confidence levels and painter confirmation.**

---

## 11. Additional questions Qeezy should ask the customer

Questions improve estimation when photos and site data are incomplete. Grouped by when they are asked.

### At project creation ( client or painter )

- Property address and type
- Interior / exterior / both
- Approximate age of building
- Monument status ( yes / no / unknown )
- Occupied or vacant
- Desired timeframe
- Who approves the quote

### After photo upload / AI pre-analysis

- "We detected ~12 window frames on the front elevation. Is the rear similar?"
- "Visible flaking on lower boards — has this been painted in the last 10 years?"
- "Is there known moisture or leak history on this wall?"
- "Are you supplying paint or should we include materials?"
- "Any areas we cannot access today ( locked, overgrown )?"
- "Scaffolding — has this been arranged before or should we quote it?"
- "Wood repairs — do you want a fixed price or allowance if rot is found?"

### Before finalising quote

- Confirm exclusions understood
- Deposit and payment terms acceptable
- Colour selection status ( chosen / pending )
- VvE or third-party approval required?

### Principle

Ask **only questions that change price, scope, or risk** — not a 50-field form. One question per screen on mobile. Skip if painter already answered on site.

---

## 12. Information that must always remain editable by the painter

The painter owns the quote. These fields are **never locked** by AI:

| Category | Examples |
|----------|----------|
| **Quantities** | m², lm, stuks, hours — every line item |
| **Unit prices & rates** | hourly rate, €/m², €/stuk |
| **Material amounts & products** | brand swap, liters, coats |
| **Prep scope & labour multipliers** | AI suggests, painter overrides |
| **Detected elements** | add/remove windows, merge/split areas |
| **Assumptions & exclusions text** | legal and commercial wording |
| **Client-facing description** | tone, detail level |
| **Total price & rounding** | final say always human |
| **Validity, terms, planning** | business decision |
| **Confidence flags** | painter can mark " verified on site " |
| **Subcontractor lines** | scaffolding, repairs |

AI may **prefill** and **highlight uncertainty**; it may not **send** or **finalize** without explicit painter action ( aligned with PROJECT_PRINCIPLES ).

---

## 13. Workflow implications for Qeezy

### Fit the real day

- Site visit happens **on mobile**, often one-handed, gloves, bright sun, poor signal
- Office calc happens **evening** — save progress, resume later
- Quote send may be **next morning** — draft state is normal

### Unit mix is normal

A single job combines m² walls, stuks kozijnen, lm boeidelen, uren prep, 1× steiger — not one universal unit.

### Trust beats magic

Painters share horror stories of software that " guessed wrong and made them look stupid. " Transparency and editability win adoption.

### Photos are input, not proof

Treat vision output as **draft detections** requiring confirmation — like an apprentice's count, not an invoice.

---

## 14. Open domain questions ( for validation with real painters )

These require user interviews in Sprint 2 discovery:

1. What percentage of quotes are lost due to slow turnaround vs. price?
2. Per-window vs. per-m² pricing — firm preference by job type?
3. Standard quote validity and deposit norms in target region?
4. Integration with accounting ( Exact, Moneybird ) — must-have or later?
5. VvE job frequency in target segment?

---

## Summary

Professional painters quote by **visiting, measuring, judging substrate, calculating mixed units, and writing defensible scope text**. The bottleneck is not arithmetic — it is **transferring messy site reality into a priced, bounded offer**.

Qeezy succeeds when it:

- Captures site evidence fast ( photos + minimal structured notes )
- Suggests quantities and flags risks from photos — with honest limits
- Asks sharp questions when information is missing
- Computes materials and labour from painter-controlled rules
- Lets the painter edit everything and send a professional PDF quickly

It fails when it pretends a photo replaces a probe, a conversation, or twenty years of prep judgement.
