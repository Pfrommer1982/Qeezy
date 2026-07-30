# ADR 005: Inspection measurement precision strategy

## Status

Accepted (Sprint 2 Slice 7)

## Context

Geometry calculations must not use JavaScript floating-point as authoritative persistence math. Measurements are stored in PostgreSQL and surfaced through APIs and UI with consistent rounding.

## Decision

1. **Storage**: Prisma `Decimal(12, 3)` for dimensions and quantities; Prisma `Int` for counts.
2. **Domain/API**: Values transported as normalized decimal strings (dot separator, up to 3 fractional digits on input).
3. **Calculations**: Fixed-point arithmetic with millimetre-scale integers (×1000) in `app/lib/inspection/inspection.decimal.ts` — no third-party decimal library for Slice 7.
4. **Input**: Accept comma or dot in user input; normalize server-side.
5. **Display**: Generally 2 decimal places in UI; store up to 3; do not round intermediate multiplication/division early (integer math defers rounding to storage precision).
6. **Bounds**: Dimensions max 999.999; count max 9999.

## Formulas (geometry only)

| Mode | Gross |
|------|-------|
| RECTANGLE | width × height × count |
| LINEAR | length × count |
| COUNT | count |
| MANUAL_* | manualQuantity |

Deduction (area modes): width × height × count. Net = gross − sum(deductions).

## Consequences

- Deterministic, testable pure functions.
- Slightly more code than `decimal.js` but zero new dependency.
- Future material calculations (Slice 10+) should reuse the same decimal module.

## Alternatives considered

- **decimal.js**: Deferred; fixed-point sufficient for millimetre precision at painter scale.
- **Float in JS**: Rejected for authoritative calculations per architecture requirements.
