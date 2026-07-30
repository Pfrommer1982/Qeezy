# ADR 003: Project reference numbering

Date: 2026-07-30  
Status: Accepted

## Context

Each Project needs a human-readable, company-unique reference suitable for quotations and customer communication. References must be generated server-side with concurrency safety.

## Decision

Use format **`PRJ-{YYYY}-{NNNNNN}`** (six-digit sequence, zero-padded).

Allocation uses a **`project_reference_counters`** table keyed by `(companyId, year)` with atomic increment inside a database transaction.

- Sequence **resets each calendar year** per company
- Client input for `reference` is rejected
- Reference is not used for authorization
- Uniqueness enforced by `(companyId, reference)` unique index

## Consequences

- Safe under concurrent project creation within one company
- Different companies may share the same numeric suffix
- Year rollover starts sequence again at 000001
- Migration backfills existing rows and seeds counters from current data

## Alternatives considered

- Row count + 1 without locking — rejected (race conditions)
- UUID-only identifiers — rejected (poor UX for painters/quotations)
- Global sequence — rejected (no tenant isolation benefit)
