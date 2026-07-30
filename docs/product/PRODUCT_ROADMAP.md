# Qeezy — Product Roadmap

Version: 1.0  
Last Updated: 2026-07-29  
Status: Active

---

## Vision

**Qeezy is a visual estimation platform** that helps trade professionals turn site evidence ( primarily photos ) into accurate, professional quotations in a fraction of the time — without replacing human judgement.

Painting contractors are **Phase 1**. The architecture, taxonomy, and workflows are built to extend to other estimation-heavy trades.

---

## Roadmap overview

```
Phase 1          Phase 2              Phase 3
Painting         Estimation depth     Multi-trade platform
(contractors)    (same vertical)      (new verticals)
     │                 │                      │
     ▼                 ▼                      ▼
  Sprint 2–4        Sprint 5–8            Sprint 9+
```

---

## Phase 1 — Painting contractors ( first market )

**Goal:** Win Dutch/Benelux small and mid-size painting firms with end-to-end quote speed and trust.

### Sprint 2 — Foundation loop ( current )

- Authentication & company tenancy
- Customers & projects
- Mobile inspection ( photos, areas, notes )
- AI-assisted element detection ( assistive )
- Editable calculation
- PDF quotation
- Dashboard & project status

**Success metric:** Painter sends first real client quote through Qeezy; 50% time reduction vs. Excel/WhatsApp baseline ( measured in beta ).

### Sprint 3 — Trust & completeness

- Company material catalog & quote templates
- Assumptions / exclusions library
- Quote versioning & copy project
- Offline photo queue hardened
- Quick quote mode ( manual, no full inspection )
- Calculation sections: paint / scaffold / wood repair

### Sprint 4 — Team & polish

- Team invites & roles ( solo mode default )
- Field → estimator handoff notifications
- Email send from platform
- Basic reporting: quotes sent, win rate, average value
- Beta billing / subscription

**Phase 1 exit criteria:** 10+ active companies sending weekly quotes; NPS ≥ 40 from owners; quote error rate < 5% ( self-reported ).

---

## Phase 2 — Additional estimation features ( painting vertical depth )

**Goal:** Become indispensable — not just faster quotes, but better quotes and downstream workflow.

### Estimation intelligence

- Improved detection accuracy for kozijnen, boeidelen, dakgoten
- Reference-scale photo guidance ( tape measure in frame )
- Risk scoring: moisture, peeling, rot indicators → suggested allowances
- Historical job comparison: " Similar to Project X "
- Seasonal planning hints on exterior quotes

### Commercial workflow

- Client portal ( view quote status, accept digitally )
- E-signature on quote acceptance
- Deposit tracking ( not full invoicing )
- VvE / property manager contact modes
- Multi-option quotes ( good / better / best )

### Integrations

- Accounting export ( Exact Online, Moneybird )
- Address / BAG lookup ( NL building data )
- Calendar export for planned jobs

### Materials & pricing

- Supplier price list import ( Sigma, Sikkens, etc. )
- Automatic liter calculation from spread rates
- Margin guardrails: warn if below company minimum

**Phase 2 exit criteria:** Average quote value accuracy within 10% of final invoice ( measured on willing beta cohort ); 30% of quotes use client portal.

---

## Phase 3 — Additional trades ( platform expansion )

**Goal:** Reuse visual estimation core for adjacent trades with similar site-visit → measure → quote workflows.

### Expansion criteria for a new vertical

A trade qualifies when it has:

1. **Visual scope** — condition and elements visible in photos
2. **Mixed units** — m², lm, stuks, hours
3. **Prep variability** — substrate drives labour
4. **Professional quotation norm** — scope + exclusions expected
5. **Fragmented software market** — Excel/WhatsApp dominant

### Planned verticals ( priority tentative )

| Order | Trade | Dutch term | Visual estimation fit | Notes |
|-------|-------|------------|----------------------|-------|
| 1 | **Painters** | Schilders | ★★★★★ | Phase 1 — launch vertical |
| 2 | **Plasterers / stucco** | Stukadoors | ★★★★☆ | m² walls, substrate, cracks — similar flow |
| 3 | **Flooring** | Vloerenleggers | ★★★★☆ | m², pattern, subfloor prep — photo of room + floor type |
| 4 | **Roofing** | Dakdekkers | ★★★☆☆ | m² roof planes; steeper access complexity; safety |
| 5 | **Insulation** | Isolatie | ★★★☆☆ | m², cavity vs. external — some hidden layers |
| 6 | **Glazing** | Glaszetters | ★★★★☆ | stuks, m² glass — strong element detection potential |
| 7 | **Solar installers** | Zonnepanelen | ★★★☆☆ | panel count, roof area; more standardized SKUs |
| 8 | **Tilers** | Tegelzetters | ★★★★☆ | m², wet areas, pattern — photo-friendly |

### Platform capabilities required before multi-trade

| Capability | Why |
|------------|-----|
| Configurable element taxonomy | kozijn vs. tegel vs. paneel |
| Trade-specific calculation templates | different default line structures |
| Trade-specific quote PDF templates | language and scope norms differ |
| Per-company primary trade setting | UI labels and defaults |
| Rules engine ( company + trade ) | pricing logic varies by vertical |

### Vertical launch pattern ( repeatable )

For each new trade:

1. **Domain research** — workflow document ( like PAINTER_WORKFLOW.md )
2. **Element taxonomy** — detectable entities + units
3. **Calculation template** — default sections and line types
4. **Beta with 5 firms** in that trade
5. **General availability** when quote accuracy validated

---

## Cross-cutting platform evolution

Capabilities that grow across all phases:

| Capability | Phase 1 | Phase 2 | Phase 3 |
|------------|---------|---------|---------|
| Mobile photo capture | ✓ | refine | shared |
| AI detection | basic | advanced | trade-tuned models |
| Editable calculation | ✓ | rules engine | trade templates |
| PDF quotes | ✓ | branded templates | trade templates |
| Multi-language | nl (+ en scaffold) | nl primary | locale packs |
| Multi-tenant SaaS | ✓ | billing | enterprise |
| API for partners | — | explore | ✓ |

---

## What Qeezy is not becoming

- **Not** a general field service management tool ( scheduling, fleet, HR )
- **Not** a CAD or measurement laser replacement
- **Not** a consumer marketplace for quotes
- **Not** an autonomous agent that sends prices without tradespeople

Stay focused: **visual evidence → confident quotation → professional output**.

---

## Strategic milestones

| Milestone | Target | Indicator |
|-----------|--------|-----------|
| **M1 — First paid quote** | Sprint 2 beta | Real PDF to real client |
| **M2 — Retained weekly use** | Phase 1 end | 10 companies, 3+ quotes/week |
| **M3 — Revenue** | Sprint 4 | Subscription live |
| **M4 — Second trade pilot** | Phase 3 start | Stukadoor or glaszetter beta |
| **M5 — Platform** | Phase 3 mature | 3+ trades, shared admin |

---

## Dependencies & risks to roadmap

| Risk | Impact on roadmap |
|------|-------------------|
| AI accuracy plateau | Phase 2 detection features delayed; rely on manual confirm |
| Slow painter adoption | Extend Phase 1; delay vertical expansion |
| Regulatory ( AI Act, data ) | EU hosting and transparency features prioritized |
| Competitor with free tool | Differentiate on trust, PDF quality, NL trade specificity |

---

## Document map

| Document | Scope |
|----------|-------|
| [PAINTER_WORKFLOW.md](./PAINTER_WORKFLOW.md) | Phase 1 domain research |
| [SPRINT_2_PRODUCT_DESIGN.md](./SPRINT_2_PRODUCT_DESIGN.md) | Sprint 2 product spec |
| [SPRINT_2_PRODUCT_CRITIQUE.md](./SPRINT_2_PRODUCT_CRITIQUE.md) | Design stress test |
| **PRODUCT_ROADMAP.md** ( this file ) | Long-term evolution |

---

**Current status:** Phase 1, Sprint 2 product design complete — awaiting approval before implementation planning.
