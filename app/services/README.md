# Business Logic Layer

All business logic for Qeezy lives in `app/services/`. This directory is intentionally empty during Sprint 1 — placeholders only.

## Rules

- Services are pure TypeScript modules with no Vue imports
- One service per domain concern (e.g. `QuoteService`, `CalculationService`)
- Feature components call services; services call `app/lib/` adapters
- Services are independently unit-testable

## Sprint 2+

Auth, quote, and calculation services will be introduced here when backend integration begins.
