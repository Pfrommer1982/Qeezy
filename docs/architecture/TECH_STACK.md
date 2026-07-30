# TECH_STACK.md

Version: 1.0

Last Updated: 2026-07-29

Status: Active

---

# Philosophy

Qeezy kiest technologie op basis van:

- Betrouwbaarheid
- Schaalbaarheid
- Onderhoudbaarheid
- Developer Experience
- Kosten
- Community
- Lange termijn ondersteuning

Nieuwe technologie wordt alleen toegevoegd wanneer deze aantoonbare meerwaarde biedt.

---

# Frontend

## Framework

Nuxt 4

### Waarom

- Server Side Rendering
- Uitstekende SEO
- Vue ecosystem
- Goede TypeScript ondersteuning
- Hoge performance
- Bekend binnen het project

---

## Language

TypeScript

JavaScript is niet toegestaan binnen de applicatie.

---

## Styling

Tailwind CSS

Waarom

- Consistent
- Hoge ontwikkelsnelheid
- Geen CSS spaghetti
- Goed onderhoudbaar

---

## Icons

Lucide Icons

---

# Backend

Nuxt Server Routes

Waarom

- Eén codebase
- Type-safe
- Snelle ontwikkeling

Wanneer microservices nodig zijn wordt dit opnieuw geëvalueerd.

---

# Database

PostgreSQL

Waarom

- Betrouwbaar
- ACID
- Schaalbaar
- Uitstekende ondersteuning

---

# ORM

Prisma

Waarom

- Type-safe
- Goede migrations
- Sterke community

---

# Authentication

Supabase Auth

Waarom

- Eenvoudig
- Veilig
- Goede Nuxt integratie

Ondersteunde login providers:

- Google
- Microsoft

Later:

- Apple
- LinkedIn

---

# Storage

Cloudflare R2

Waarom

- Lage opslagkosten
- Geen egress kosten
- Schaalbaar

Hier worden opgeslagen:

- Foto's
- PDF offertes
- Rapportages

---

# AI

AI bestaat uit meerdere gespecialiseerde onderdelen.

Nooit één model voor alles.

---

## Vision

Doel:

Objectdetectie

Segmentatie

Afmetingen

Schadeherkenning

---

## LLM

Doel:

Offertes schrijven

Samenvattingen

Adviezen

Rapporten

Nooit berekeningen uitvoeren.

---

## Calculation Engine

Eigen software.

Alle berekeningen zijn deterministisch.

Geen AI.

---

# PDF

PDF generatie gebeurt server-side.

---

# Mail

Resend

Waarom

- Betrouwbaar
- Goede API
- Developer vriendelijk

---

# Logging

Nog te bepalen.

Voorkeur:

Sentry

---

# Analytics

Nog te bepalen.

Voorkeur:

PostHog

---

# Deployment

Frontend

Vercel

Backend

Nog te bepalen

Database

Nog te bepalen

---

# API

REST

GraphQL wordt voorlopig niet gebruikt.

---

# Mobile

Mobile First

Progressive Web App

Native apps worden pas ontwikkeld wanneer hiervoor aantoonbare meerwaarde bestaat.

---

# Testing

Vitest

Playwright

---

# Documentation

Markdown

Architectural Decision Records (ADR)

---

# Git

Main

Development

Feature branches

Nooit direct committen naar main.

---

# Coding Standards

Strict TypeScript

ESLint

Prettier

Geen any.

Geen console.log.

Geen tijdelijke oplossingen.

---

# Security

Alle secrets via environment variables.

Nooit hardcoded credentials.

Nooit gevoelige informatie in de frontend.

---

# Future

De architectuur moet uitbreidbaar zijn naar meerdere vakbranches zonder fundamentele wijzigingen aan de kern.
