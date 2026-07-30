# Product Validation — Contractor Perspective

Version: 1.0  
Last Updated: 2026-07-29  
Status: Final validation — pending approval before implementation  
Reviewer: 30 years as professional painting contractor ( owner-operator, Netherlands residential & light commercial )  
Validates: [PAINTER_WORKFLOW.md](./PAINTER_WORKFLOW.md), [SPRINT_2_PRODUCT_DESIGN.md](./SPRINT_2_PRODUCT_DESIGN.md), [SPRINT_2_PRODUCT_CRITIQUE.md](./SPRINT_2_PRODUCT_CRITIQUE.md)

---

## Validation stance

I have quoted thousands of jobs. I have lost money on bad assumptions, won jobs on fast turnaround, and watched software demos that clearly were not built by anyone who has stood on a ladder in November with a rolmaat in their teeth.

This document answers whether Qeezy, as designed, matches how money is actually made in this trade.

**Verdict preview:** The direction is right. The risk is building too much software between me and the PDF my client signs. The product must feel like a sharp apprentice — not a boss.

---

## 1. Which parts of this workflow would a real painter never use?

### Would not use ( or would use once, then abandon )

| Designed feature | Why a real painter skips it |
|------------------|----------------------------|
| **Separate " Detections " screen** | I don't think in bounding boxes. I count kozijnen while walking. If AI lives on another screen, I won't go back. |
| **Detailed customer CRM before quoting** | Mrs. De Vries gets name + phone in my notebook. Full CRM before I know if I want the job — homework. |
| **Project status pipeline ( won/lost )** | Solo painters mark nothing; we remember. Status tracking is for Linda in the office, not for Jan on the van. Useful only if someone chases follow-ups. |
| **Role management as daily UI** | I am owner, estimator, and field worker. " Field role " only matters when I hire my nephew — until then, hide it. |
| **Quote version history as a browsable screen** | I need the last PDF in WhatsApp, not a museum. History matters for disputes, not daily work. |
| **English locale** | Irrelevant on site. Fine for platform; never shown to my clients. |
| **Per-photo voice notes ( if fiddly )** | I'll WhatsApp myself a voice memo before I tap six times in an app. |
| **Polygon editing on photos** | Never. I am not a surveyor. |
| **Waiting on AI before leaving the property** | I leave when I've walked the job. Analysis can run while I drive. |
| **Mandatory area hierarchy ( Front → Sub-area → Photo )** | Sometimes I shoot 15 photos in two minutes and sort later. Forced structure on site = friction. |

### Would use reluctantly ( only if payoff is obvious )

| Feature | Condition for use |
|---------|-------------------|
| **Team invites** | Only when second person actually quotes or uploads weekly |
| **Material catalog setup** | Once, if it saves typing " Sigma S2U " on every quote |
| **Gap-filling questions** | Only if ≤3 questions and they change the price |
| **Dashboard** | Only if it shows " finish these 2 quotes tonight " — not vanity metrics |

### Would use every time

- Phone camera → photos linked to job
- Fast line items ( m², stuks, steiger, uren )
- Company defaults pre-filled
- PDF that looks like I paid a designer
- Copy last similar job
- Edit every number without fighting the app

---

## 2. Which screens would feel unnecessary?

Ranked by " why am I here? " frustration:

| Screen | Verdict | Contractor comment |
|--------|---------|-------------------|
| **Summary tab** | Unnecessary as separate screen | Duplicate of dashboard card. Merge into project header. |
| **Customers list ( standalone )** | Low value early | I find customers through projects, not alphabetically. |
| **Detections tab** | Unnecessary | Belongs on photos or calculation, not alone. |
| **History tab** | Low frequency | PDF archive link in quote step is enough for Sprint 2. |
| **Settings ( deep nested )** | Necessary once | First week only. Then never unless rate changes. |
| **Separate " Analysis processing " screen** | Unnecessary | Toast notification beats a screen. |
| **New project wizard ( 5 steps )** | Too many for repeat use | First project: fine. Job 20: I want **"+ Offerte"** → address → camera. |
| **Login every session** | Acceptable if remembered | Logout must exist; daily login kills adoption. |

### Screens that must exist ( non-negotiable )

1. **Dashboard** — open jobs needing price
2. **Project workspace** — one screen, progressive steps
3. **Camera / photos** — fast capture
4. **Price sheet** — line items, sections, total
5. **Quote preview + send** — PDF + assumptions gate
6. **Company setup** — once

**Target screen count for daily quote:** 4 logical steps, not 8 tabs.

---

## 3. Which information is missing during a site visit?

The current design covers photos and basic project data well. What still gets lost on site — and causes quote revisions:

### Missing from product design ( should be capturable )

| Information | Why it matters | Capture method |
|-------------|----------------|----------------|
| **Which elevations / rooms were NOT visited** | " You didn't see the back " — classic dispute | Quick checklist: Voor / Achter / Links / Rechts / Zolder — tick visited or **niet bekeken** |
| **Ladder vs. steiger decision** | €800–€3.000 swing | Single toggle per elevation + height estimate |
| **Substrate quick grade ( A/B/C )** | Drives prep hours | A = sound, B = minor prep, C = heavy — per area, not per photo |
| **Who was present & what was promised verbally** | " You said furniture was included " | Optional note: " Gesproken met cliënt: … " timestamp |
| **Paint system unknown / assumed** | Wrong primer specification | Flag: **Systeem onbekend — prijs op basis van standaard renovatie** |
| **Lead / asbestos suspicion ( pre-1970 )** | Legal exposure | Year built + checkbox: **Monument / voor 1970 — geen sloop zonder onderzoek** |
| **Neighbour / VvE access needed** | Delay risk | Toggle: toestemming nog nodig |
| **Client budget signal** | Avoid wasting evenings | Optional: onder / midden / geen indicatie ( private field, not on PDF ) |
| **Competition count** | Pricing strategy | " 2 andere offertes " — private |
| **Parking / unload distance** | Labour allowance | 30 sec picker: voor deur / 50m / moeilijk |
| **Power & water on site** | Exterior spray, cleanup | Ja / nee |
| **Existing colour / same colour** | Coat count | Zelfde kleur / kleurwissel donker→licht |
| **Glazing / kit renewal scope** | Huge on old kozijnen | Per elevation: kit vervangen ja/nee/gedeeltelijk |

### Cannot capture fully on site ( accept gap, ask later )

- Exact rot extent
- Exact m² without measure
- Moisture % — unless painter carries meter ( many don't )
- Client final colour choice

**Product rule:** Missing visit data should produce **flags on the quote**, not silent guesses.

---

## 4. Which calculations still require manual intervention?

**All of them** — if the painter is professional. Software can assist; it cannot replace judgement on these:

| Calculation | Why manual stays |
|-------------|------------------|
| **Prep hours** | Fingernail test, tap on wood, history with alkyd — not in photo |
| **Net m² from gross** | Deduction % is habit and house asymmetry |
| **Kozijnen pricing** | Often per stuk tiers ( klein/middel/groot ), not measured mm |
| **Steiger weeks** | Access, pavement permit, season — rule of thumb |
| **Houtrot allowance** | Fixed €X or " nader te bepalen " — business choice |
| **Labour multiplier on bad substrate** | 1.0× → 2.5× — experience |
| **Material liters** | Spread rate adjusted for profile, brush vs. spray, porosity |
| **Waste factor** | 5–15%, painter preference |
| **Pack rounding** | Buy 2×10L not 17.3L — supplier reality |
| **Travel / voorrijkosten** | Zone-based, job size threshold |
| **Margin & psychological rounding** | €4.850 not €4.827 — final human touch |
| **BTW treatment** | 21% vs. verlegd — client type |
| **Fixed vs. hourly for extras** | Client relationship |

### What software can calculate **after** painter confirms inputs

- Liters = confirmed m² × coats ÷ spread rate × waste factor
- Material cost = liters × price from catalog
- Labour cost = hours × rate
- Section subtotals and BTW arithmetic
- **Never auto-finalize prep hours from AI alone**

---

## 5. Which legal or commercial information is required on a professional quotation?

Netherlands / Benelux — what I put on every serious quote and what protects me in a dispute:

### Legally / commercially required ( must appear on PDF )

| Item | Detail |
|------|--------|
| **Company identity** | Bedrijfsnaam, adres, KvK-nummer, BTW-nummer |
| **Client identity** | Naam, adres ( werkadres if different ) |
| **Quote reference & date** | Offertenummer, datum |
| **Scope description** | Wat wél wordt gedaan — helder Nederlands |
| **Price** | Totaalbedrag, BTW specificatie ( incl. or excl. — both stated clearly ) |
| **Validity period** | " Offerte geldig tot … " |
| **Payment terms** | Aanbetaling, rest bij oplevering, termijnen |

### Strongly expected ( professional standard; dispute prevention )

| Item | Detail |
|------|--------|
| **Assumptions ( uitgangspunten )** | Substrate sound unless noted, client clears rooms, etc. |
| **Exclusions ( niet inbegrepen )** | Steiger vergunning, houtrot beyond X, lead, asbestos, furniture |
| **Planning indication** | Start window, duration estimate |
| **Material specification** | Merk/systeem or " equivalent naar keuze uitvoerder " |
| **Number of coats** | Where not obvious |
| **Warranty statement** | Short — often " conform fabrikant " |

### Required before painter sends ( product gate, not optional UI )

1. Scroll + confirm assumptions block ( checkbox )
2. BTW basis confirmed ( particulier 21% incl. vs. zakelijk )
3. Validity date set
4. Total manually visible and confirmed

### Not required on quote PDF ( but useful internally )

- Hourly rate breakdown ( many painters hide labour/materiaal split )
- AI confidence scores
- Photo gallery ( optional appendix — rarely sent to consumer )

---

## 6. Which settings should be configurable per company?

One-time setup + occasional edits. **Not per project.**

| Setting group | Examples |
|---------------|----------|
| **Identity** | Name, logo, address, KvK, BTW, bank IBAN, phone, email, website |
| **Quote document** | Footer text, default validity ( 30 days ), payment terms template, warranty line |
| **Assumptions library** | Standard uitgangspunten paragraphs ( editable per send ) |
| **Exclusions library** | Standard niet-inbegrepen paragraphs |
| **Default rates** | Uurloon, €/m² gevel, €/m² binnen, €/stuk kozijn ( S/M/L tiers ) |
| **Material defaults** | Preferred brand/system, default coats interior/exterior |
| **Markup rules** | Material markup %, minimum margin warning threshold |
| **Travel** | Voorrijkosten zones or flat fee rules |
| **Steiger defaults** | Weekly rate, transport, permit allowance |
| **Houtrot template** | Default allowance line or " n.t.b. " text |
| **BTW defaults** | Standard 21% incl.; B2B verlegd option |
| **Numbering** | Offerte prefix, next number |
| **PDF language** | Nederlands ( primary ) |
| **Team** | Invites, roles ( hidden until used ) |

### Should NOT be buried in company settings

- Project-specific scope ( belongs on project )
- One-off discount ( belongs on quote line )

---

## 7. Which values differ between companies?

Every painter prices differently. Qeezy must never assume industry singletons.

| Parameter | Typical variation |
|-----------|-------------------|
| **Paint brands** | Sigma, Sikkens, Flexa, house brand, client-supplied |
| **Spread rates ( dekking )** | Product sheet + personal adjustment 10–25% |
| **Labour rates** | €35–€65/hour all-in depending region and positioning |
| **€/m² façade** | €25–€55/m² depending prep included or not |
| **€/stuk kozijn** | €85–€250 per window depending size tier and prep |
| **Coats default** | 2 vs. 3 for colour change — company habit |
| **Waste factor** | 5–15% |
| **Material markup** | 0% ( pass-through ) to 40% |
| **Steiger pricing** | Own tower vs. rental subcontractor |
| **BTW** | Incl. consumer vs. excl. + verlegd B2B |
| **Travel / voorrij** | Free under 20km vs. always €75 |
| **Minimum job charge** | €350 call-out on small jobs |
| **Prep multipliers** | Company rules for grade B/C substrate |
| **Quote validity** | 14–90 days |
| **Deposit %** | 0–40% |
| **Working hours assumption** | m²/hour productivity rates |
| **Season uplifts** | Winter exterior premium — some firms |

**Product implication:** All numeric defaults are **company-scoped seeds**. Project overrides always win. No global " Qeezy standard rate. "

---

## 8. Which defaults should Qeezy learn over time?

Learning must be **transparent and resettable** — I must see why a default changed.

| Learnable default | Source | Guardrail |
|-------------------|--------|-----------|
| **€/m² by job type** | Median of my last N similar projects | Show " based on 8 jobs "; I can reset |
| **€/stuk kozijn by tier** | My historical wins | Don't learn from " lost " jobs unless I mark |
| **Typical prep multiplier by substrate grade** | My overrides vs. AI suggestion | Minimum 5 jobs before suggesting |
| **Steiger allowance frequency** | How often I add steiger on exterior | Prompt, don't auto-add |
| **Material liters adjustment factor** | My pack rounding habits | Optional |
| **Quote validity & deposit** | Last used on sent quotes | Safe to learn |
| **Assumption paragraphs I delete** | Stop pre-filling those | Safe |
| **Assumption paragraphs I always keep** | Pin to template | Safe |
| **Average time inspection → send** | Analytics for me only | Not a default |
| **Copy-project suggestion** | " Similar to Keizersgracht 12 " | Suggest, never auto-copy |

### Must NOT learn silently

- Final total price on new job
- Prep hours from photos alone
- Client budget signals
- Margin targets that auto-adjust lines

**Contractor trust rule:** " Qeezy suggests €42/m² based on your last 6 exterior jobs " — good. Hidden adjustment — fired.

---

## 9. Which actions should be possible completely offline?

Site visits happen in cellars and behind row houses with no signal.

| Offline action | Priority |
|----------------|----------|
| **Open existing project** | Critical |
| **Create new project ( minimal )** | Critical — name, address cached locally |
| **Take photos** | Critical |
| **Add text notes per photo/area** | Critical |
| **Tick visit checklist ( elevations visited )** | High |
| **Substrate grade A/B/C per area** | High |
| **Manual line items & quantities** | High — evening quote in train without signal |
| **Edit prices from remembered company defaults** | High — cached defaults |
| **Preview quote layout ( cached template )** | Medium |
| **Generate final PDF** | **Requires sync** — PDF must reflect server truth for legal consistency |
| **AI detection** | **Requires sync** — never fake offline AI |
| **Send email** | **Requires sync** |
| **Login ( first time )** | Online only |
| **Company settings change** | Online only |

**Offline UX honesty:** Show **" Wijzigingen worden verzonden zodra u online bent "** — never pretend AI ran offline.

---

## 10. Which actions should take less than 10 seconds?

If it takes longer on a ladder, I won't do it.

| Action | Target |
|--------|--------|
| **Open app → camera for current project** | ≤3 sec ( last project shortcut ) |
| **Snap photo** | ≤2 sec ( shutter to saved ) |
| **Add photo to " Achtergevel "** | ≤5 sec ( remember last area ) |
| **New quick project ( returning user )** | ≤10 sec — address autocomplete + start |
| **Add line: 1× steiger regel** | ≤5 sec from template |
| **Add line: kozijn ×12** | ≤8 sec |
| **Copy previous project** | ≤10 sec to duplicate shell |
| **See total price while editing** | Always visible — 0 extra taps |
| **Mark elevation " niet bekeken "** | ≤3 sec |
| **Confirm AI count " 12 kozijnen klopt "** | ≤5 sec inline |
| **Send PDF to WhatsApp share sheet** | ≤5 sec after PDF ready |

### Actions that legitimately take longer ( don't force ≤10 sec )

- First company setup ( 15–30 min once )
- First full exterior quote ( 20–40 min — still beats Excel )
- Reviewing assumptions before send ( 2–3 min — legal necessity )
- Responding to AI gap questions ( 1–2 min if limited to 3 )

---

## 11. Which AI suggestions could create liability if they are wrong?

Where I sue myself — or my client sues me — if the app was believed:

| AI suggestion | Liability if wrong | Severity |
|---------------|-------------------|----------|
| **Window / door count** | Under-quote labour and material | High |
| **Wall area m² from photo** | Wrong price by thousands | Critical |
| **" Substrate sound "** | Paint failure, callback, reputation | Critical |
| **" No moisture risk "** | Coating failure within 12 months | Critical |
| **" No rot visible "** | Structural repair not quoted | Critical |
| **Paint system identification** | Wrong primer → adhesion failure | High |
| **Coat count recommendation** | Coverage failure, extra visit | Medium |
| **Scaffolding not needed** | Safety and cost disaster | Critical |
| **Material liters** | Too little on site, delay | Medium |
| **Prep hours estimate** | Margin loss or overpriced loss of job | High |
| **Total price suggestion** | Client treats as commitment | Critical |
| **" Monument status unlikely "** | Wrong materials, fine | High |
| **Lead paint " unlikely "** | Health and legal exposure | Critical |
| **Automatic exclusions text** | Wrong legal scope | High |

### Liability protection ( product requirements )

1. AI output labelled **" Suggestie — controle verplicht "** everywhere
2. No AI text on client PDF without painter edit/confirm
3. Audit trail internal: what was suggested vs. what was sent
4. Terms of service: painter is quoter of record ( business, not engineering detail here )
5. Never use word **" gegarandeerd "** or **" exact "** for vision-derived values

---

## 12. Where should the software force the painter to confirm something manually?

Forced confirmation is not annoyance — it is where I protect my margin and my name.

| Gate | What painter confirms | Why forced |
|------|----------------------|------------|
| **Before calculation uses photo data** | Element counts per elevation OR " handmatig ingevoerd "** | Count errors are expensive |
| **Before m² enters line items** | **Geverifieerd op locatie** toggle per quantity | Photo scale unreliable |
| **Substrate grade C or unknown** | Prep allowance line exists or **bewust uitgesloten** | Scope disputes |
| **Exterior job, height > ladder** | Steiger line or **bewust geen steiger** | Cost + safety |
| **Before PDF generate** | Assumptions + exclusions scrolled & checkbox | Legal shield |
| **Before PDF generate** | BTW basis ( incl./excl., verlegd ) | Tax correctness |
| **Before PDF generate** | Validity end date set | Commercial standard |
| **Before PDF generate** | Total price visible — no auto-send | Human owns number |
| **First quote with new company defaults** | " Defaults controleren "** one-time | Onboarding |
| **AI total differs >15% from painter total** | Explain or override ( internal note ) | Catch fat-finger |
| **" Niet bekeken " elevation exists** | Exclusion on PDF mentions unvisited areas | Dispute prevention |
| **Houtrot risk flagged, no repair line** | Confirm exclusion wording | Callback prevention |

### Should NOT force ( friction without value )

- Confirm every photo delete
- Confirm every line item edit
- Re-login daily on personal phone
- Answer 12 questions every job

**Principle:** Force at **boundaries** — when data crosses from internal draft to **client-facing commitment**.

---

## 13. Ideal quotation workflow

Design goal: **experienced painter, typical residential exterior with inspection, fewest steps, no dead screens.**

Assumptions: company already set up; returning user; mobile on site + optional desktop to finish.

---

### Flow overview ( 4 phases, 12 actions )

```
[A] START ( ≤30 sec )
[B] ON SITE ( 10–25 min, offline OK )
[C] PRICE ( 10–25 min, offline partial )
[D] SEND ( 3–5 min, online required )
```

---

### Phase A — START ( dashboard → ready to shoot )

**Action 1 — Tap "+ Offerte"** ( 3 sec )  
Dashboard shows big button. Secondary: " Kopieer recente offerte."

**Action 2 — Klant & adres** ( 10 sec )  
- Autocomplete address  
- Naam + telefoon only required  
- Toggle: Binnen / Buiten / Beide ( sets template )  
- Optional: " Kopieer van … " picker  

**Action 3 — Land in project workspace** ( 0 sec )  
Single screen with progress rail at top:

```
● Foto's  ○ Check  ○ Prijs  ○ Verstuur
```

Camera button dominant. No tabs.

---

### Phase B — ON SITE ( inspection without bureaucracy )

**Action 4 — Shoot photos by elevation** ( bulk of visit )  
- Bottom bar: **Voor | Achter | Links | Rechts | Detail** — last used sticky  
- Tap elevation → camera opens → burst shoot → auto-save offline  
- Optional: long-press elevation → **" Niet bekeken "**  

**Action 5 — 30-second checklist** ( before leaving driveway )  
One screen, all toggles, no typing:

| Vraag | Input |
|-------|-------|
| Steiger nodig? | Ja / Nee / Onbekend |
| Bezetting | Bewoond / Leeg |
| Substrate overall | A / B / C |
| Kit/kozijnen renovatie | Ja / Gedeeltelijk / Nee |
| Kleurwissel problematisch? | Ja / Nee |
| Notitie ( optional ) | One text field |

**Action 6 — Done on site** ( 1 tap )  
**" Inspectie afgerond — analyse op achtergrond "**  
Painter leaves. AI runs async. No waiting.

---

### Phase C — PRICE ( the money screen )

Can happen mobile in van or desktop at home — same project state.

**Action 7 — Confirm counts** ( 2–5 min )  
Notification: **" 14 kozijnen voorgesteld — klopt?"**  
Inline per elevation:

```
Voorgevel:  6 kozijnen  [✓ Klopt] [Wijzig]
Achtergevel: niet bekeken — [uitsluiting op offerte]
```

Tap Wijzig → number picker, not polygon editor.  
**Forced gate:** cannot proceed with unconfirmed counts on visited elevations.

**Action 8 — Price sheet ( one screen )**  
Four collapsed sections with subtotals:

```
▼ Schilderwerk     €3.240
▼ Steigerwerk      €  850
▼ Houtreparatie    €  n.t.b.  ⚠
▼ Overig           €   75
─────────────────────────
Totaal ( excl. BTW ) €4.165
```

- Lines pre-seeded from confirmed counts + company defaults  
- Every quantity shows badge: **Geschat** or **Geverifieerd**  
- Tap line → edit qty, unit, rate — always  
- **Forced gate:** exterior + steiger=Nee + height implied → confirm exclusion  

**Action 9 — AI gap ping ( only if needed, max 3 )**  
Example: **" Geen houtrot-regel — bewust uitgesloten?"** → adds exclusion paragraph.

**Action 10 — Quote text** ( 2 min )  
- Scope paragraph pre-filled from lines  
- Assumptions + exclusions from company library  
- Validity date default  
- BTW toggle  
- **Forced gate:** checkbox **" Uitgangspunten gelezen "**  

---

### Phase D — SEND

**Action 11 — Preview PDF** ( 5 sec open )  
Looks like my company. Offertenr, date, all legal fields present.

**Action 12 — Share** ( 5 sec )  
**" Deel via … "** → WhatsApp, email, download.  
**" Markeer als verzonden "** → dashboard clears card.

**Total intentional taps ( experienced user, similar job copied ): 25–40**  
**Total time: 25–45 minutes first time; 15–25 minutes with copy.**

---

### Workflow comparison

| Current design risk | Ideal workflow |
|--------------------|----------------|
| 6 tabs | 1 workspace + progress rail |
| Detections screen | Inline on elevation summary |
| Customer CRM first | Minimal at start |
| Wait for AI | Async + notify |
| Assumptions in quote tab | Forced gate before PDF |
| No " niet bekeken " | Explicit + PDF exclusion |

---

### Two entry paths ( both must exist )

| Path | When | Steps |
|------|------|-------|
| **Volledig** | Exterior, new client, €5k+ | A→B→C→D ( above ) |
| **Snel** | Touch-up, repeat client, interior 1 room | A ( copy project ) → C → D — skip B or 1 photo only |

---

## 14. Validation summary

### What passes validation

- Painter stays in control — aligned with trade reality
- Photos as evidence, not truth — honest
- Company-scoped defaults — respects market variation
- PDF with assumptions/exclusions — professional standard
- Critique revisions ( linear flow, sections, gates ) — necessary

### What fails validation without change

| Gap | Required fix before implementation |
|-----|-----------------------------------|
| No **" niet bekeken "** elevation model | Add to inspection + PDF exclusion |
| No **substrate A/B/C** quick grade | Add to 30-sec checklist |
| Detections as separate concept | Merge into elevation confirm step |
| PDF generate without assumption gate | Hard block |
| No **snelle offerte** path | Parallel entry, same PDF engine |
| Learning defaults undefined in design | Specify transparent learning rules |
| Offline PDF implied possible | Clarify: PDF requires sync |

### Final contractor statement

I would use Qeezy if it gets me from my driveway to a PDF my wife would be proud to send — in one evening, without feeling like I am feeding a machine.

If it makes me wait for AI, tap through tabs, or sends a number I did not explicitly stand behind, I go back to Excel and WhatsApp.

**Build the ideal workflow in Section 13. Cut everything else.**

---

## 15. Approval gate

| Document | Status |
|----------|--------|
| PAINTER_WORKFLOW.md | Validated — minor gaps noted in §3 |
| SPRINT_2_PRODUCT_DESIGN.md | Validated with required revisions in §14 |
| SPRINT_2_PRODUCT_CRITIQUE.md | Incorporated |
| **PRODUCT_VALIDATION.md** ( this file ) | Ready for stakeholder approval |

**Implementation must not begin until this validation and prior product design are approved.**

Recommended approval checklist:

- [ ] Ideal workflow ( §13 ) accepted as Sprint 2 UX target
- [ ] Forced confirmation gates ( §12 ) accepted
- [ ] Offline scope ( §9 ) accepted
- [ ] Company-configurable parameters ( §6–7 ) accepted
- [ ] AI liability labelling ( §11 ) accepted
- [ ] " Snelle offerte " path included in Sprint 2 or explicitly deferred with date

---

## Related documents

- [PAINTER_WORKFLOW.md](./PAINTER_WORKFLOW.md)
- [SPRINT_2_PRODUCT_DESIGN.md](./SPRINT_2_PRODUCT_DESIGN.md)
- [SPRINT_2_PRODUCT_CRITIQUE.md](./SPRINT_2_PRODUCT_CRITIQUE.md)
- [PRODUCT_ROADMAP.md](./PRODUCT_ROADMAP.md)
