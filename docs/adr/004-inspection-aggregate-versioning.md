# ADR 004: Inspection aggregate versioning and mutation strategy

## Status

Accepted (Sprint 2 Slice 7)

## Context

Inspection, areas, surfaces, and deductions form one logical aggregate. Multiple users or tabs may edit the same inspection during site visits. We need a practical concurrency strategy without building collaborative editing or a generic command bus.

## Decision

1. **Fine-grained HTTP endpoints** for areas, surfaces, and deductions (preferred over a single aggregate save command).
2. **Optimistic concurrency** via an integer `version` on `Inspection`, incremented on every aggregate mutation (including child create/update/delete/reorder and lifecycle actions).
3. **All mutation requests** require `expectedVersion` in the body. Stale versions return `INSPECTION_VERSION_CONFLICT` (409).
4. **Child mutations** run in a database transaction that updates child data and increments the parent `Inspection.version` atomically.

Archive and restore also increment version. Restoring preserves status; archiving does not change status.

## Consequences

- Clients must track and send the current version after each successful mutation.
- Simple to reason about without event sourcing.
- No partial child writes without version bump when transactions are used correctly.
- Future slices can add aggregate save later if needed; version field remains compatible.

## Alternatives considered

- **ETag/If-Match**: Rejected for Slice 7 to keep client/composable logic simpler with explicit JSON version.
- **Single aggregate PATCH**: Rejected due to larger payloads and harder partial UI saves on tablet workflows.
