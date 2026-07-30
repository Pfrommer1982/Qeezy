# Terminology — Internal English ↔ Dutch UI

Version: 1.0  
Last Updated: 2026-07-29  
Status: Official — pending approval before Sprint 2 implementation  
Companion: [UBIQUITOUS_LANGUAGE.md](./UBIQUITOUS_LANGUAGE.md)

---

## Purpose

This document maps **internal English business terms** ( developers, APIs, database ) to **Dutch UI copy** shown to painters.

**Rules:**

1. Painters never see internal English identifiers in the product.
2. Dutch must sound natural to an experienced schildersbedrijf owner — not translated software jargon.
3. Prefer trade terms over literal translations.
4. When a concept is internal-only, mark **UI: hidden** — no Dutch label required in product.
5. Buttons use verbs where possible ( **Bevestigen**, **Verzenden** ).

---

## Translation table

### Organisation & access

| Internal English | Dutch UI term | Short explanation | Wording rationale |
|------------------|---------------|-------------------|-------------------|
| Company | Bedrijf | Het schildersbedrijf dat Qeezy gebruikt | Neutral; matches KvK context |
| Company Settings | Bedrijfsinstellingen | Tarieven, logo, standaardteksten | Standard SaaS Dutch; clear scope |
| User | Gebruiker | Ingelogde medewerker | Only in team/settings context |
| Role | Rol | Rechtenpaket | **UI: hidden** until team features shown |
| Permission | — | Enkel actie | **UI: hidden** — never shown to painters |
| Membership | Teamlid | Koppeling persoon ↔ bedrijf | **UI: hidden** in labels; " Uitnodigen " in flow |

---

### Commercial parties & job container

| Internal English | Dutch UI term | Short explanation | Wording rationale |
|------------------|---------------|-------------------|-------------------|
| Customer | Klant | Vaste relatie in uw administratie | Scalable across trades; natural in CRM and multi-project context |
| Client | Opdrachtgever (op offerte) | Wie de offerte ontvangt | Used on PDF addressee when formal; defaults from Klant |
| Contact Person | Contactpersoon | Contact op locatie / beslisser | Individual at Klant — not the organisation record |
| Project | Project | Werkzaamheden op één locatie | Canonical term; lifecycle extends beyond single offerte |
| Site Visit | Locatiebezoek | Fysiek bezoek aan het pand | **UI: rarely shown** — usually implied by Opname start |
| Quotation Status | Status | Waar de offerte staat | Prefixed in UI: " Status: Concept " |

**When Customer = Client ( typical private job ):**
- UI shows **Klant** everywhere
- PDF addressee uses Klant name — no separate " Opdrachtgever " step

**When Customer ≠ Client ( e.g. VvE ):**
- **Klant** = VvE ( relationship )
- **Opdrachtgever op offerte** = name/address on PDF
- **Contactpersoon** = beheerder met wie u sprak

**Quotation Status values:**

| Internal | Dutch UI |
|----------|----------|
| draft | Concept |
| sent | Verzonden |
| won | Gegund / Binnen |
| lost | Niet gegund |
| expired | Verlopen |
| cancelled | Geannuleerd |

*" Gegund " is common in construction tendering; " Binnen " is colloquial alternative for solo UI.*

---

### Site evidence ( inspection )

| Internal English | Dutch UI term | Short explanation | Wording rationale |
|------------------|---------------|-------------------|-------------------|
| Inspection | Opname | Digitale werkopname op locatie | Industry term " werkopname "; shorter in UI |
| Site Area | Onderdeel | Groepering van foto's | Plain language; avoids " gebied " |
| Elevation | Gevelzijde | Buitenzijde van het pand | Matches " voorgevel ", " achtergevel " |
| Room | Ruimte | Binnenruimte | Natural: " woonkamer ", " hal " |
| Photo | Foto | Genomen of geüpload beeld | Universal |
| Observation | Waarneming | Iets gezien of beoordeeld (door u of Qeezy) | Broader than a note; professional tone |
| Detection | — | AI-herkenning | **Not shown as noun** — use phrasing below |
| AISuggestion | Voorstel | Wat Qeezy denkt te zien | Soft; avoids " detectie " |
| Confidence | Betrouwbaarheid | Hoe zeker u of Qeezy bent | Applies to AI **and** professional judgement |
| Origin | Bron | Waar deze gegevens vandaan komen | **UI: often as badge**, not headline noun |
| Estimate | Schatting | Nog niet bevestigde hoeveelheid | Distinct from confirmed Meting |
| Measurement | Meting | Bevestigde hoeveelheid | Only after Bevestiging |
| Confirmation | Bevestiging | U staat achter dit getal | Verb button: **Bevestigen** or **Klopt** |
| Risk | Let op | Iets dat scope of prijs kan raken | **Internal tone**; not " risico " on client PDF |
| Not visited (elevation) | Niet bekeken | Deze zijde is niet geïnspecteerd | Product validation term — critical |

**Origin badges ( Dutch UI ):**

| Internal Origin | Dutch badge |
|-----------------|-------------|
| AI | Via Qeezy |
| Painter | Door u bevestigd |
| Customer | Door opdrachtgever |
| Imported | Geïmporteerd |
| Historical | Uit eerdere opdracht |
| Manual | Handmatig ingevuld |

**Confidence labels:**

| Level | Dutch UI |
|-------|----------|
| high | Hoog |
| medium | Matig |
| low | Laag — controleren |

**Detection phrasing in UI ( preferred over noun " Detection " ):**

| Context | Dutch UI copy |
|---------|---------------|
| Inline on photo | " Qeezy stelt 6 kozijnen voor op deze gevelzijde " |
| Low confidence | " Even controleren — onzeker " |
| Action button | **Klopt** / **Wijzig** |

**Estimate vs Measurement in UI:**

| State | Dutch badge / label |
|-------|---------------------|
| Estimate (unconfirmed) | **Schatting** — nog bevestigen |
| Measurement (confirmed) | **Bevestigd** / **Gemeten op locatie** |

**Elevation presets ( quick picker ):**

| Internal | Dutch UI |
|----------|----------|
| front | Voorgevel |
| rear | Achtergevel |
| left | Linkergevel |
| right | Rechtergevel |
| other | Overig |

---

### Elements & surfaces

| Internal English | Dutch UI term | Short explanation | Wording rationale |
|------------------|---------------|-------------------|-------------------|
| Object | — | Telbaar element | **UI: use specific type** ( Kozijn, Deur ) |
| Surface | Oppervlak | Oppervlakte in m² | Shown with unit: " 42 m² gevel " |
| Window Frame | Kozijn | Raamkozijn | Universal trade Dutch |
| Door | Deur | Deur ( met kozijn indien scope ) | Universal |
| Facade | Gevel | Buitenmuur in m² | " Gevel " not " façade " |
| Gutter | Dakgoot | Goot in lm of stuks | Exact trade term |
| Roof Edge | Boeideel | Rand / windveer aan dak | What painters say on site |

---

### Materials & coating

| Internal English | Dutch UI term | Short explanation | Wording rationale |
|------------------|---------------|-------------------|-------------------|
| Material | Materiaal | Verf, primer, hulpmiddel | Catalog context |
| Paint System | Systeem | Opbouw lagen ( primer + deklaag ) | Short in UI; tooltip explains |
| Primer | Grondverf | Eerste laag / primer | Painters say " grondverf " |
| Top Coat | Deklaag | Zichtbare afwerklaag | Clear; avoids English " topcoat " |
| Material Usage | Verbruik | Liters / kg benodigd | Shown as " 12,5 liter " not jargon |
| Waste Factor | Snijverlies | Extra % materiaal | Tooltip: " Spill, poriën, snijverlies " |

---

### Labour, prep & access

| Internal English | Dutch UI term | Short explanation | Wording rationale |
|------------------|---------------|-------------------|-------------------|
| Preparation | Voorbereiding | Schuren, kitten, afplakken | Broader than only " prep " |
| Repair | Houtreparatie | Structureel / houtrot herstel | Specific section name painters expect |
| Scaffolding | Steigerwerk | Steiger, huur, montage | Exact term from quotes |
| Labour | Arbeidsuren | Uren werk | Or " Werk " in section header |
| Labour Rate | Uurloon | € per uur | Standard |
| Travel Cost | Voorrijkosten | Reiskosten naar locatie | Exact term on Dutch quotes |

---

### Pricing engine

| Internal English | Dutch UI term | Short explanation | Wording rationale |
|------------------|---------------|-------------------|-------------------|
| Calculation | Calculatie | Prijsopbouw intern | Painters say " de calculatie " |
| Calculation Item | Regel | Eén regel in de calculatie | Like invoice line; " Post " also acceptable |
| Rate Card | Standaardtarieven | uw normale prijzen | Settings; friendly not " rate card " |
| Price Rule | Prijsregel | Automatische aanpassing | Settings only; advanced |
| Markup | Marge | Opslag op materiaal | " Marge " understood by owners |
| VAT | BTW | Belasting | Legal term; incl./excl. always stated |

**Calculation section headers ( product validation ):**

| Internal section | Dutch UI |
|------------------|----------|
| Paint work | Schilderwerk |
| Scaffolding | Steigerwerk |
| Repair | Houtreparatie |
| Other | Overig |

---

### Quotation & output

| Internal English | Dutch UI term | Short explanation | Wording rationale |
|------------------|---------------|-------------------|-------------------|
| Quotation | Offerte | Document naar opdrachtgever | Universal NL business |
| Quotation Version | Versie | v1, v2 op PDF | " Offerte nr. …-v2 " |
| Assumption | Uitgangspunt | Wat we aannemen als waar | Legal tone painters recognise |
| Exclusion | Niet inbegrepen | Wat zit niet in de prijs | Exact phrase clients expect |
| Approval | Akkoord geven | Voordat PDF de deur uit gaat | Button: **Offerte bevestigen** |
| PDF | PDF | Offerte als bestand | Keep PDF — universal |
| Attachment | Bijlage | Opgeslagen bestand | Generic file context |
| Template | Standaardtekst | Herbruikbare alinea | Settings: " Standaardteksten " |
| History | Geschiedenis | Wat wanneer is gebeurd | Low-frequency screen |
| Manual Override | Handmatig gewijzigd | Badge when user changed AI/system value | Past tense badge, not accusatory |

---

### Actions & workflow steps

| Internal English | Dutch UI ( verbs / labels ) | Context |
|------------------|----------------------------|---------|
| Create Project | **Nieuw project** | Dashboard primary CTA |
| Quick Quotation mode | **Snelle offerte** | Skip full opname |
| Copy Project | **Project kopiëren** | From existing job |
| Start Inspection | **Opname starten** | Begin foto's |
| Complete Inspection | **Opname afronden** | Leave site |
| Confirm counts | **Aantal bevestigen** | Elevation summary |
| Generate PDF | **PDF maken** | Before share |
| Share | **Delen** | WhatsApp / e-mail sheet |
| Mark sent | **Markeer als verzonden** | Pipeline update |
| Scroll assumptions | **Uitgangspunten gelezen** | Required checkbox |

**Progress rail ( ideal workflow ):**

| Step | Dutch UI |
|------|----------|
| Photos | Foto's |
| Review | Controleren |
| Price | Prijs |
| Send | Versturen |

---

## Concepts intentionally not shown in UI

| Internal English | Reason |
|------------------|--------|
| Permission | Security model — no user-facing label |
| Role ( until team used ) | Solo painters are implicit owner |
| Detection ( as noun ) | Use " Qeezy stelt … voor " phrasing |
| Object ( abstract ) | Use Kozijn, Deur, etc. |
| Site Visit ( separate ) | Merged into Opname language |
| AISuggestion ( identifier ) | Use " Voorstel " or full sentence |
| Price Rule | Settings jargon — " Prijsregel " only for advanced users |
| Membership | Implementation detail |

---

## UI copy patterns

### AI must sound assistive

| Avoid | Prefer |
|-------|--------|
| " Detectie voltooid " | " Qeezy heeft suggesties klaar " |
| " 12 kozijnen gedetecteerd " | " Qeezy stelt 12 kozijnen voor " |
| " Automatische meting " | " Schatting — bevestigen " |
| " AI heeft prijs berekend " | " Calculatie op basis van uw tarieven " |
| " AI zekerheid " | " Betrouwbaarheid " ( human or AI ) |
| " Notitie " as Observation | " Waarneming " |

### Commitment gates must sound serious

| Gate | Dutch UI |
|------|----------|
| Assumptions | " Ik heb de uitgangspunten en het niet inbegrepen gelezen " |
| Scaffolding missing | " Geen steigerwerk opgenomen — bewust? " |
| Not visited elevation | " Achtergevel niet bekeken — opnemen in niet inbegrepen? " |
| Send quote | " Offerte bevestigen en PDF maken " |

---

## Final review — terminology document

### Duplicated or confusing terms resolved

| Issue | Resolution |
|-------|------------|
| Klant vs Opdrachtgever | **Klant** = Customer ( CRM ); **Opdrachtgever** = Client on PDF when distinct |
| Project vs Opdracht | **Project** only — not Opdracht |
| Inspectie vs Opname | **Opname** — painters say " werkopname " |
| Waarneming vs Notitie | **Waarneming** for Observation; **Notitie** reserved for optional free text field label only |
| Schatting vs Meting | **Schatting** = Estimate; **Meting** = confirmed Measurement |
| AI Confidence vs Confidence | **Betrouwbaarheid** for all sources |
| Herkend object vs Detectie | Avoid both as labels; use **Voorstel** phrasing |
| Calculatie vs Prijsopbouw | **Calculatie** in UI; " Prijsopbouw " as step label acceptable |
| Facade vs Gevel | **Gevel** only |
| Tarief vs Rate Card | **Standaardtarieven** in settings |

### Overlapping definitions checked against UBIQUITOUS_LANGUAGE

| English pair | Dutch distinguishes? |
|--------------|------------------------|
| Customer / Client / Contact Person | Yes — Klant / Opdrachtgever (PDF) / Contactpersoon |
| Observation / Detection | Yes — Waarneming vs Voorstel-zin |
| Estimate / Measurement | Yes — Schatting vs Meting |
| Confirmation | Bevestigen / Klopt |
| Assumption / Exclusion | Yes — Uitgangspunt vs Niet inbegrepen |
| Calculation / Quotation | Yes — Calculatie vs Offerte |
| Preparation / Repair | Yes — Voorbereiding vs Houtreparatie |
| Elevation / Facade | Yes — Gevelzijde ( side ) vs Gevel ( m² surface ) |
| Origin / Confidence | Yes — Bron badge vs Betrouwbaarheid label |

### Missing UI terms added

- **Schatting / Bevestigd** for Estimate vs Measurement
- **Bron** badges for Origin
- **Betrouwbaarheid** for Confidence ( AI and human )
- **Contactpersoon** distinct from Klant
- **Niet bekeken** for unvisited elevations
- **Snelle offerte** for quick path
- **Standaardtarieven** for Rate Card
- Section headers: Schilderwerk, Steigerwerk, Houtreparatie, Overig
- Progress rail: Foto's → Controleren → Prijs → Versturen

### Proposed improvements ( for approval )

1. **Glossary ban list** for UI copywriters: never use Detectie, Object, Inspection, Customer as English in Dutch UI.
2. **Project** and **Klant** are allowed Dutch UI terms ( canonical, not anglicisms to avoid ).
3. **Consistent " Qeezy " attribution** for AI-origin suggestions.
4. **Formal PDF voice** uses **u** throughout; **Opdrachtgever** on letterhead when Client ≠ Klant.
5. **Add microcopy review** with one real painter before Sprint 2 UI implementation.
6. **Sync DOMAIN_MODEL.md** after final language approval.

### Revision history

| Date | Change |
|------|--------|
| 2026-07-29 | Initial release |
| 2026-07-29 | Rev 2: Project, Klant/Client/Contactpersoon, Waarneming, Schatting, Origin, Confidence |

---

## Quick reference — most used terms

| Internal English | Dutch ( UI ) |
|----------------------|--------------|
| Project | Project |
| Customer | Klant |
| Client | Opdrachtgever (op offerte) |
| Contact Person | Contactpersoon |
| Inspection | Opname |
| Elevation | Gevelzijde |
| Observation | Waarneming |
| Estimate | Schatting |
| Measurement | Meting |
| Confirmation | Bevestiging |
| Origin | Bron |
| Confidence | Betrouwbaarheid |
| Quotation | Offerte |
| Calculation | Calculatie |
| Calculation Item | Regel |
| Assumption | Uitgangspunt |
| Exclusion | Niet inbegrepen |
| Scaffolding | Steigerwerk |
| Window Frame | Kozijn |

---

## Approval

| Item | Status |
|------|--------|
| TERMINOLOGY.md | Approved ( rev 2 pending final sign-off ) |
| UBIQUITOUS_LANGUAGE.md | Approved ( rev 2 pending final sign-off ) |
| Implementation | Blocked until both approved |

---

## Related documents

- [UBIQUITOUS_LANGUAGE.md](./UBIQUITOUS_LANGUAGE.md)
- [DOMAIN_MODEL.md](./DOMAIN_MODEL.md)
- [../product/PRODUCT_VALIDATION.md](../product/PRODUCT_VALIDATION.md)
