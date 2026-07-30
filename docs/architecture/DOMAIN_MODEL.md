# DOMAIN_MODEL.md

Version: 1.0

Last Updated: 2026-07-29

Status: Active

---

# Purpose

Dit document beschrijft de kernobjecten van Qeezy.

Deze objecten vormen de basis van de volledige applicatie.

Iedere module binnen Qeezy gebruikt dezelfde definities.

---

# Core Entities

## User

Een gebruiker van Qeezy.

Kan eigenaar of medewerker zijn van een bedrijf.

Eigenschappen

- id
- naam
- email
- telefoon
- rol
- voorkeuren

---

## Company

Een bedrijf dat Qeezy gebruikt.

Voorbeelden:

- Schilderbedrijf
- Glaszetter
- Dakdekker (toekomst)

Eigenschappen (Slice 3)

- id
- name
- slug (unique, URL-safe)
- email
- phone (optional)
- website (optional)
- street, houseNumber, postalCode, city (optional)
- country
- vatNumber (optional)
- chamberOfCommerceNumber (optional)
- logoUrl (optional)
- onboardingStatus (`PENDING` | `COMPLETE`)
- createdAt, updatedAt

Legacy note: Dutch property names in earlier drafts map to English API/database fields above.

---

## Membership

Links a **User** to a **Company** with a role.

Eigenschappen (Slice 4)

- id
- companyId
- userId
- role (`OWNER` | `ADMIN` | `ESTIMATOR` | `FIELD`)
- createdAt

Rules:

- Unique per `(companyId, userId)` pair
- Multiple memberships per user are allowed in schema; product currently resolves a single active company (see `docs/infrastructure/TENANT_ISOLATION.md`)
- Roles drive centralized permissions via `TenantAuthorizationService`

---

## TenantContext (server-only)

Trusted runtime context resolved per request — not a persisted entity.

Fields:

- authUserId
- userId
- companyId
- membershipId
- role

Used by repositories and services to scope all tenant-owned data access.

---

## Customer

De opdrachtgever (tenant-owned).

Eigenschappen (Slice 5)

- id
- companyId (server-only; never from client)
- type (`PRIVATE` | `BUSINESS`)
- displayName (server-computed)
- firstName, lastName (optional; required for PRIVATE)
- companyName (optional; required for BUSINESS)
- email, phone, secondaryPhone (optional)
- street, houseNumber, houseNumberAddition, postalCode, city (optional)
- country
- notes (optional)
- archivedAt (optional — soft archive)
- createdAt, updatedAt

Rules:

- Belongs to exactly one Company
- Archive is reversible via `archivedAt`; no hard delete in Slice 5
- Future Projects reference Customer; archiving does not delete Projects

---

## Project

Een concrete opdracht voor één klant (tenant-owned).

Eigenschappen (Slice 6)

- id, companyId (server-only)
- customerId (immutable after creation)
- reference (`PRJ-{YYYY}-{NNNNNN}`, server-generated)
- title, description (optional)
- status (DRAFT → … → COMPLETED/CANCELLED)
- workType (INTERIOR | EXTERIOR | BOTH, optional)
- site address fields (snapshot, not live-linked to customer)
- contact fields (optional)
- desiredStartDate, desiredCompletionDate (optional)
- internalNotes (optional)
- archivedAt (soft archive)
- createdAt, updatedAt

Future children: Inspection, Photo, Estimate, Quotation.

---

## Inspection

Een inspectie van een project.

Kan meerdere foto's bevatten.

Resultaat:

- gedetecteerde objecten
- opmerkingen
- risico's

---

## InspectionAttachment (Slice 8)

A file (photo or PDF) attached to an inspection, area, or surface.

Properties

- storagePath (immutable, server-generated)
- originalFilename, mimeType, fileExtension, fileSize
- imageWidth, imageHeight (optional, set on complete)
- caption, sortOrder
- uploadedByUserId
- uploadCompletedAt, archivedAt

Exactly one owner: `inspectionId` OR `inspectionAreaId` OR `inspectionSurfaceId`.

Supported: jpg, jpeg, png, webp, heic, pdf. No AI analysis in Slice 8.

---

## Photo (future / Slice 9+)

## Detection

Een object dat door Vision AI is gevonden.

Bijvoorbeeld:

- Kozijn
- Deur
- Gevel
- Boeideel
- Dakgoot

Eigenschappen

- type
- confidence
- polygon
- oppervlakte
- opmerkingen

---

## Calculation

De technische berekening.

Bevat uitsluitend feiten.

Bijvoorbeeld:

- m²
- liters verf
- uren
- steiger
- materiaal

Geen tekst.

Geen AI.

---

## Quote

De offerte.

Bestaat uit:

- calculatie
- offerte tekst
- voorwaarden
- prijs
- PDF

---

## Rule

Een bedrijfsregel.

Bijvoorbeeld:

"Kozijnen ouder dan 20 jaar krijgen extra grondverf."

Of

"Bij monumentale panden altijd 20% extra arbeid."

---

## Material

Een materiaal.

Bijvoorbeeld:

- Sigma S2U
- Schuurpapier
- Tape

Eigenschappen

- prijs
- leverancier
- dekking
- verpakking

---

# Relationships

Company

↓

Users

↓

Customers

↓

Projects

↓

Inspection

↓

Photos

↓

Detections

↓

Calculation

↓

Quote

---

# Design Principles

Alle entiteiten krijgen:

- unieke ID
- created_at
- updated_at

Soft deletes waar mogelijk.

Geen businesslogica binnen entiteiten.

Businesslogica hoort thuis in services.

---

# Future Entities

Niet voor versie 1.

- Factuur
- Planning
- Werkbon
- Voorraad
- Medewerker
- Voertuig
- Leverancier
- Contract
- Agenda
