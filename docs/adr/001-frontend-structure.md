# ADR-001: Frontend Structure and Layered Architecture

Date: 2026-07-29  
Status: Accepted

---

## Context

Qeezy requires a frontend architecture that scales from Sprint 1 placeholders to a full SaaS platform with AI, calculations, and document generation.

---

## Decision

### Directory structure

```
app/
├── assets/          Build-processed CSS and fonts
├── components/ui/   Design-system primitives (dumb, presentational)
├── composables/     App-wide UI composables (no business logic)
├── config/          Runtime configuration (navigation, theme, routes, branding)
├── constants/       Immutable application constants
├── features/        Self-contained feature modules
├── layouts/         Page shells
├── lib/             External system adapters (vision, ocr, pdf, storage)
├── pages/           Thin route entry points
├── services/        Business logic layer
├── types/           Shared TypeScript types (split by domain)
└── utils/           Pure helper functions
```

Nuxt auto-imports components from `app/components/ui/` and `app/features/**/components/` (configured in `nuxt.config.ts`).

### Layered dependency flow

```
Presentation → Feature → Service → Lib (Adapter) → Infrastructure
```

### Rules

1. Pages are thin wrappers — they set layout and render a feature component
2. UI components are dumb — props in, events out, no business logic
3. Business logic belongs exclusively in `app/services/`
4. External integrations belong exclusively in `app/lib/` — no generic `ai/` folder
5. Configuration lives in `app/config/`, constants in `app/constants/`
6. Theme tokens are defined in `app/config/theme.ts` and consumed via `tailwind.config.ts`
7. User-facing strings live in `i18n/locales/` via `@nuxtjs/i18n`
8. No `features/auth/` in Sprint 1 — login is a visual placeholder until Sprint 2

---

## Consequences

- New features add a folder under `app/features/` without restructuring existing code
- Services can be tested independently of Vue
- External provider swaps require changes only in `app/lib/`
- Sprint 2 auth introduces `features/auth/` and `services/auth/` without refactoring Sprint 1 shell
