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

Eigenschappen

- id
- bedrijfsnaam
- kvk
- btw
- adres
- instellingen

---

## Customer

De opdrachtgever.

Eigenschappen

- naam
- adres
- email
- telefoon
- notities

Een klant kan meerdere projecten hebben.

---

## Project

Een concrete opdracht.

Bijvoorbeeld:

"Schilderwerk woning Amsterdam"

Een project bevat:

- inspectie
- foto's
- calculatie
- offerte
- status

---

## Inspection

Een inspectie van een project.

Kan meerdere foto's bevatten.

Resultaat:

- gedetecteerde objecten
- opmerkingen
- risico's

---

## Photo

Een foto behorend bij een inspectie.

Eigenschappen

- bestand
- gps
- tijdstip
- camera
- EXIF
- AI analyse

---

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
