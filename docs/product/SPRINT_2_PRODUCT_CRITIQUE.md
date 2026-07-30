# Sprint 2 — Product Critique

Version: 1.0  
Last Updated: 2026-07-29  
Status: Active  
Reviewer perspective: Experienced painting contractor ( 20+ years, owner-operator )  
Reviews: [SPRINT_2_PRODUCT_DESIGN.md](./SPRINT_2_PRODUCT_DESIGN.md)

---

## Purpose

This document stress-tests the Sprint 2 product design before implementation. Each issue is evaluated as a contractor would — not as an engineer defending the design.

Severity scale:

| Level | Meaning |
|-------|---------|
| **Critical** | Would cause wrong quotes, lost jobs, or refusal to use the product |
| **High** | Significant friction or trust damage in daily use |
| **Medium** | Annoying but workable; fix before scale |
| **Low** | Polish; can defer |

---

## Issue 1 — Too many tabs before I can price

| | |
|---|---|
| **Severity** | High |
| **Explanation** | Project detail with Summary, Inspection, Detections, Calculation, Quote, History feels like software architecture, not how I think. On site I think: *photos → what's wrong → what does it cost → send*. Five tabs means hunting. After a long day I won't explore. |
| **Improved solution** | Single **progress rail** on mobile: Photos → Review → Price → Send. Advanced tabs available but default is linear. Show a checklist: " 3 of 4 steps done " on dashboard card. |

---

## Issue 2 — AI detections as separate step may feel like extra work

| | |
|---|---|
| **Severity** | High |
| **Explanation** | If AI shows wrong window counts, I fix them and wonder why I bothered. Worse if I trust it and don't check — callback on site. Separate " Detections tab " suggests AI is the main event; for me it's a **checklist helper**. |
| **Improved solution** | Merge detection review into **photo view**: tap photo → overlays with " 3 kozijnen suggested — correct? " Confirm inline. No separate taxonomy screen unless I expand. Default: count by elevation, not polygon nerd view. |

---

## Issue 3 — Missing " quick quote without full inspection " path

| | |
|---|---|
| **Severity** | Medium |
| **Explanation** | Not every job gets 40 photos. Small interior room or repeat client for touch-up — I want **manual quote in 5 minutes** without forced inspection wizard. Forcing full flow feels like the software is in charge. |
| **Improved solution** | **" Snelle offerte "** mode: skip photos, manual line items only, optional single photo. Same PDF output. Full inspection path remains default for exterior. |

---

## Issue 4 — Scaffolding and wood rot not first-class line types

| | |
|---|---|
| **Severity** | High |
| **Explanation** | These kill margin. Burying them in generic " questions " or manual lines means I forget. Every experienced quote mentally separates: **paint work / steiger / houtrot / overig**. |
| **Improved solution** | Calculation template with **fixed sections**: Schilderwerk, Steigerwerk, Houtreparatie, Overig. Each section subtotal visible. System prompts if exterior job has zero scaffolding line ( " steiger niet ingevuld — bewust? " ). |

---

## Issue 5 — Per-window vs. per-m² not resolved in product

| | |
|---|---|
| **Severity** | High |
| **Explanation** | I price kozijnen per stuk, gevel per m². Design mentions both but doesn't say how painter switches. Wrong unit = wrong price × 30%. |
| **Improved solution** | Each line item declares unit at creation. Detections map to default unit by element type ( kozijn → stuks, gevel → m² ). Painter changes unit in one tap. Show **worked example** in empty state. |

---

## Issue 6 — Assumptions and exclusions buried in quote step

| | |
|---|---|
| **Severity** | Critical |
| **Explanation** | Assumptions are my legal shield. If they're step 10 in a tab I rush, I send bare quotes and get burned. Client says " I thought prep was included. " |
| **Improved solution** | **Assumptions block is mandatory** before PDF — cannot skip. Pre-filled from company template; painter must scroll and confirm ( checkbox ). Show word count preview: " 4 exclusions included. " |

---

## Issue 7 — No " same as last job " duplication early enough

| | |
|---|---|
| **Severity** | Medium |
| **Explanation** | Half my quotes are similar houses in same street. Re-entering customer, rates, and line structure wastes time. Duplicate mentioned late in journey. |
| **Improved solution** | **" Kopieer project "** on dashboard and inside new project wizard step 1. Copy: customer optional, photos optional, calculation template yes. Saves 15 minutes. |

---

## Issue 8 — Field role may create incomplete projects that stall

| | |
|---|---|
| **Severity** | Medium |
| **Explanation** | Marco uploads 6 blurry photos, no areas, no notes. Linda opens project next day — unusable. Owner blames software. |
| **Improved solution** | Field upload requires **minimum**: project linked, at least one area label, 1 photo. Optional checklist before submit: " Achtergevel gemist? " Push notification to estimator: " Inspectie klaar voor review " with completeness score. |

---

## Issue 9 — Async AI without clear expectation

| | |
|---|---|
| **Severity** | Medium |
| **Explanation** | I upload photos in client's driveway, wait 30 seconds, nothing happens — I assume it's broken and go back to WhatsApp albums. |
| **Improved solution** | Immediate message: **" Analyse duurt 2–5 minuten. U kunt doorgaan — we sturen een melding. "** Allow manual entry immediately in parallel. Badge when suggestions ready. Never block photo upload on AI. |

---

## Issue 10 — Customer entity friction for one-off jobs

| | |
|---|---|
| **Severity** | Medium |
| **Explanation** | Mrs. Jansen called once. Creating full customer record feels like CRM homework. I skip it and put name in notes — data mess. |
| **Improved solution** | **Quick create:** name + phone only required; email optional. " Add details later. " Merge duplicate customers suggestion. Project always creatable with minimal client info. |

---

## Issue 11 — Desktop-first calculation on small phone unrealistic

| | |
|---|---|
| **Severity** | High |
| **Explanation** | Editing 15 line items on phone after site visit is misery. I'll wait until home office — but then photos-on-phone / calc-on-laptop handoff must be seamless. |
| **Improved solution** | Product explicitly supports **handoff:** mobile for capture, desktop notification " Project X ready to price. " Mobile calculation = adjust totals and send; detailed line edit optimized for desktop but possible on mobile via simplified list. |

---

## Issue 12 — Unrealistic photo → m² automation expectation

| | |
|---|---|
| **Severity** | Critical |
| **Explanation** | If marketing or UI implies " foto = m² ", I will trust it once, underquote a dormer gable, lose €800. Never trust app again. |
| **Improved solution** | UI language: **" Geschat " / " Handmatig geverifieerd "** badges on every quantity. Photo-derived values never auto-flow to PDF without explicit " Geverifieerd op locatie " tap. Training empty state explains limits honestly. |

---

## Issue 13 — Question fatigue

| | |
|---|---|
| **Severity** | Medium |
| **Explanation** | 12 questions after photos — I tap through without reading, same as assumptions problem. |
| **Improved solution** | Max **3 questions per screen**; only questions that change price >€100 or add exclusion. Skip all with " Ik heb dit op locatie bekeken " for experienced users ( logged default ). |

---

## Issue 14 — Missing VvE / property manager mode

| | |
|---|---|
| **Severity** | Low ( for Sprint 2 painter focus ) |
| **Explanation** | 30% of exterior work in cities is VvE — different billing, specs, contact. Not in personas. |
| **Improved solution** | Add optional **" Opdrachtgever type "**: particulier / VvE / zakelijk. Changes quote header and payment terms template. Full VvE workflow Phase 2+. |

---

## Issue 15 — Quote versioning invisible to client relationship

| | |
|---|---|
| **Severity** | Low |
| **Explanation** | I send v3, client compares to v1 in email thread — confusion. |
| **Improved solution** | PDF footer: **" Offerte nr. 2026-014-v2 "**, date, supersedes previous. Project history shows diff summary: price change, scope change. |

---

## Issue 16 — Roles overkill for 80% of users

| | |
|---|---|
| **Severity** | Medium |
| **Explanation** | Solo painters see Admin, Estimator, Field — feels enterprise. I am all four people. |
| **Improved solution** | **Solo mode default:** all permissions, team features hidden until " Medewerker uitnodigen " clicked. Roles appear only when second user joins. |

---

## Issue 17 — No weather / seasonality hint on exterior quotes

| | |
|---|---|
| **Severity** | Low |
| **Explanation** | Exterior quote in October — I should note " uitvoering voorjaar 2027 " but forget in text. |
| **Improved solution** | Optional **planning hint** field auto-suggested from quote date + job type. One line in PDF terms. |

---

## Issue 18 — Material specification too generic

| | |
|---|---|
| **Severity** | Medium |
| **Explanation** | Client compares quotes — " Sigma vs cheap house brand " matters. Generic " latex verf " looks unprofessional. |
| **Improved solution** | Company material catalog ( even 5 presets ) for quote PDF: **" Sigma S2U Allure, 2 lagen "**. Painter picks from dropdown per line or project default. |

---

## Opportunities summary

| Opportunity | Impact |
|-------------|--------|
| Linear mobile flow vs. tabs | Faster adoption |
| Inline detection on photos | Fewer clicks, more trust |
| Quick quote mode | Covers small jobs |
| Section-based calculation ( paint / scaffold / rot ) | Fewer costly omissions |
| Mandatory assumptions confirmation | Legal protection |
| Copy project | Major time save |
| Solo mode hiding roles | Less intimidation |
| Verified vs. estimated badges | Trust and honesty |

---

## Design verdict after critique

The Sprint 2 design is **directionally correct** but risks **over-engineering the navigation** and **under-emphasizing legal/commercial text** ( assumptions, exclusions, section structure ).

**Must address before implementation planning:**

1. Linear mobile journey ( Issue 1 )
2. Mandatory assumptions gate ( Issue 6 )
3. No silent photo → m² trust ( Issue 12 )
4. Paint / scaffold / rot sections ( Issue 4 )
5. Unit clarity per line item ( Issue 5 )

**Can refine during Sprint 2 build:**

- Quick quote mode
- Solo vs. team UX
- Copy project prominence

---

## Recommended design updates

Incorporate critique into [SPRINT_2_PRODUCT_DESIGN.md](./SPRINT_2_PRODUCT_DESIGN.md) before approval:

- Replace tab-first mobile IA with step-based flow
- Add calculation sections template
- Add quote confirmation gate for assumptions
- Add quick quote path
- Add solo company mode default

*( Implementation plan waits for product approval — no code changes in this sprint phase. )*
