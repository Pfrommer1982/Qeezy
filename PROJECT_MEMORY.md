# Qeezy — Project Memory

Version: 1.1  
Last Updated: 2026-07-29  
Status: Active

---

## Purpose

This document captures architectural decisions and structural conventions that every developer and AI agent must follow when working on Qeezy.

---

## Layered Architecture

Qeezy follows a strict layered architecture. Dependencies flow downward only — never upward, never skipping layers.

```
Presentation Layer       app/pages/, app/layouts/, app/components/ui/
        ↓
Feature Layer            app/features/<feature>/
        ↓
Service Layer            app/services/
        ↓
External Adapter Layer   app/lib/
        ↓
Infrastructure           Database, storage, auth providers (Sprint 2+)
```

### Presentation Layer

- Vue pages, layouts, and UI components
- Renders data and handles user interaction
- **Never contains business logic**

### Feature Layer

- Self-contained feature modules (`dashboard`, future: `customers`, `quotes`)
- Composes UI components into feature-specific views
- Orchestrates calls to the Service Layer
- **Never talks directly to external systems**

### Service Layer (`app/services/`)

- **All business logic lives here**
- Future examples: `QuoteService`, `CalculationService`, `VisionService`, `PricingService`, `ImageAnalysisService`, `PdfService`
- Services are pure TypeScript — no Vue dependencies
- Independently testable
- Called by the Feature Layer; calls Lib adapters for external systems

Business logic must **never** live inside:

- Vue components
- Composables
- Utils
- Lib

### External Adapter Layer (`app/lib/`)

- **Exclusively** wrappers and adapters around external systems
- Subdirectories: `vision/`, `ocr/`, `pdf/`, `storage/`
- Each integration is isolated — **no generic `ai/` folder**
- Different AI capabilities (Vision, OCR, LLM, Embeddings) remain separated
- Lib adapters are called exclusively by Services
- Adapters translate external API shapes; they do not contain business rules

### Infrastructure

- Database, file storage, authentication providers
- Introduced in Sprint 2+

---

## Configuration vs Constants

| Location         | Purpose                                          | Examples                                                |
| ---------------- | ------------------------------------------------ | ------------------------------------------------------- |
| `app/config/`    | Runtime configuration, theme, navigation, routes | `navigation.ts`, `theme.ts`, `branding.ts`, `routes.ts` |
| `app/constants/` | Immutable application-wide constants             | `DEFAULT_LANGUAGE`, `SUPPORTED_LANGUAGES`               |

Configuration is environment-aware and may change. Constants are fixed application rules.

---

## Composables

- App-wide UI state only (e.g. navigation open/closed)
- Read configuration from `app/config/` — never hardcode values
- **Never contain business logic**

---

## Utils

- Pure, side-effect-free helper functions
- No Vue imports, no external SDK wrappers
- Example: `cn.ts` for class name merging
- External integrations belong in `app/lib/`, not here

---

## Types

- Split by domain in `app/types/` — no catch-all `index.ts`
- Feature-specific types live in `app/features/<feature>/types/`

---

## Accessibility

Mandatory for every UI component:

- Semantic HTML
- Keyboard navigation
- Visible focus states
- Appropriate ARIA attributes
- WCAG AA compliance where applicable

---

## Sprint 1 Status

Sprint 1 establishes the frontend foundation:

- Nuxt 4 + TypeScript strict + Tailwind CSS
- UI component library with accessibility
- Responsive layout and navigation
- Placeholder pages (login, dashboard)
- Error pages (404, 500)
- PWA support
- `app/services/` and `app/lib/` exist as architectural placeholders
- `app/constants/` holds application-wide constants

Authentication, database, and business services are deferred to Sprint 2+.

## Sprint 1.5 Status (Hardening)

Sprint 1.5 makes the Sprint 1 foundation production-ready without adding product features:

- Feature components registered via Nuxt `components` config
- `@nuxtjs/i18n` with Dutch (default) and English locale files
- Theme consolidated: `app/config/theme.ts` → `tailwind.config.ts` → Tailwind utilities
- Navigation split: authenticated nav (dashboard) vs public nav (login via direct URL)
- `useNavigation` uses SSR-safe `useState` instead of module singleton
- Dead UI components removed (Badge, Skeleton, LoadingOverlay, ErrorAlert)
- GitHub Actions CI: lint, format, build, unit tests, Playwright E2E
- `DEFINITION_OF_DONE.md` populated
- `.env.example` and `.nvmrc` (Node 22) added

---

## Core Principles

- Thin pages
- Fat feature modules
- Dumb UI components
- Reusable design system
- Mobile first
- Long-term maintainability over short-term speed
- Accessibility is mandatory
