# SYSTEM_ARCHITECTURE.md

Version: 1.0

Last Updated: 2026-07-29

Status: Active

---

# Overview

Qeezy is opgebouwd uit losse modules.

Iedere module heeft één duidelijke verantwoordelijkheid.

Modules communiceren uitsluitend via gedefinieerde services en API's.

Directe afhankelijkheden tussen modules worden zoveel mogelijk voorkomen.

---

# High Level Architecture

                    Web / PWA
                        │
                        ▼
                Nuxt Application
                        │
        ┌───────────────┼────────────────┐
        ▼               ▼                ▼
 Authentication   Business Logic     AI Gateway
        │               │                │
        ▼               ▼                ▼
 Database      Calculation Engine   Vision Provider
        │               │                │
        ▼               ▼                ▼
 Storage        PDF Generator      LLM Provider

---

# Core Modules

## Authentication

Verantwoordelijkheden

- Login
- Gebruikers
- Rollen
- Sessies

---

## Customer Management

Verantwoordelijkheden

- Klanten
- Adressen
- Contactpersonen
- Projecthistorie

---

## Project Management

Verantwoordelijkheden

- Offertes
- Projecten
- Status
- Planning

---

## Image Management

Verantwoordelijkheden

- Uploads
- Compressie
- Metadata
- Opslag

---

## Vision Engine

Verantwoordelijkheden

- Objectdetectie
- Segmentatie
- Schadeherkenning
- Afmetingen

Vision levert uitsluitend data.

Nooit prijzen.

---

## Calculation Engine

Belangrijkste module van Qeezy.

Verantwoordelijkheden

- Oppervlaktes
- Materialen
- Arbeid
- Uren
- Marges
- BTW
- Totaalprijs

Alle berekeningen zijn volledig deterministisch.

Hier wordt geen AI gebruikt.

---

## AI Gateway

Verantwoordelijkheden

Communicatie met AI providers.

Ondersteunt meerdere modellen.

Nooit directe afhankelijkheid van één leverancier.

---

## Offer Generator

Verantwoordelijkheden

- Offertetekst
- Samenvatting
- Klantvriendelijke uitleg

Gebruikt LLM.

Nooit prijsberekeningen.

---

## PDF Engine

Verantwoordelijkheden

- Offertes
- Rapportages
- Inspectieverslagen

---

## Notification Service

Verantwoordelijkheden

- Email
- Statusupdates
- Meldingen

---

## File Storage

Verantwoordelijkheden

- Foto's
- PDF's
- Bijlagen

---

# AI Flow

Foto's

↓

Vision Provider

↓

Gedetecteerde objecten

↓

Calculation Engine

↓

Resultaten

↓

LLM

↓

Offerte

↓

PDF

---

# Design Rules

Iedere module heeft:

- één verantwoordelijkheid
- eigen services
- eigen tests
- duidelijke interfaces

Modules kennen elkaars interne werking niet.

---

# Future Modules

Niet voor versie 1.

- Planning
- CRM
- Facturatie
- Voorraadbeheer
- Agenda
- Personeel
- Boekhouding
- Leveranciers
- Mobiele inspecties

---

# Architecture Principles

- Losse koppeling
- Hoge samenhang
- Testbaar
- Schaalbaar
- Provider onafhankelijk
- AI onafhankelijk
- Cloud native