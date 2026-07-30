# Entity ownership

Version: 1.1  
Last Updated: 2026-07-30  
Status: Active

---

## Hierarchy

```
Company (tenant root)
├── Customer
│   └── Project
│       └── Inspection
│           ├── InspectionAttachment (inspection-level)
│           └── InspectionArea
│               ├── InspectionAttachment (area-level)
│               └── InspectionSurface
│                   ├── InspectionAttachment (surface-level)
│                   └── SurfaceDeduction
```

Project belongs directly to **Company** and references **Customer** via foreign key.

---

## Customer

| Aspect | Policy |
| ------ | ------ |
| Tenant owner | `Company` via `company_id` foreign key |
| Foreign-key ownership | Every `Customer` row belongs to exactly one `Company` |
| Archive behavior | Soft archive via `archivedAt`; reversible; excluded from active lists by default |
| Hard delete | **Not supported**; blocked when related `Project` rows exist (`onDelete: Restrict`) |
| Project relationship | Projects reference Customer; archiving Customer does not cascade delete Projects |
| New projects | Cannot be created for archived customers |
| Audit expectations | `CustomerCreated`, `CustomerUpdated`, `CustomerArchived`, `CustomerRestored` (process-local) |
| Personal data | Names, email, phone, address, notes are mutable by authorized members |
| Retention / GDPR | Customer records contain personal data; formal retention/export/deletion policy deferred |

---

## Project

| Aspect | Policy |
| ------ | ------ |
| Tenant owner | `Company` via `company_id` foreign key |
| Customer relation | `customerId` required; **immutable after creation** (Slice 6) |
| Reference | `PRJ-{YYYY}-{NNNNNN}` unique per company; server-generated; yearly counter reset |
| Archive behavior | Soft archive via `archivedAt`; status preserved; reversible |
| Hard delete | **Not supported** in Slice 6 |
| Inspection children | Areas/surfaces/deductions cascade on area delete; inspection archived not hard-deleted |
| Customer delete | `Customer → Project` uses `onDelete: Restrict` |
| Site address | Snapshot at creation; not dynamically bound to customer address changes |
| Audit expectations | `ProjectCreated`, `ProjectUpdated`, `ProjectStatusChanged`, `ProjectArchived`, `ProjectRestored` |
| Personal data | Contact fields and notes may contain PII; mutable by authorized members |
| Retention / GDPR | Deferred formal policy; archive is not erasure |

---

## InspectionAttachment (Slice 8)

| Aspect | Policy |
| ------ | ------ |
| Tenant owner | `Company` via `company_id` |
| Parent owner | Exactly one: `inspectionId`, `inspectionAreaId`, or `inspectionSurfaceId` |
| Storage | Supabase private bucket; path `{companyId}/{inspectionId}/.../{attachmentId}.{ext}` |
| Hard delete | **Not supported**; archive only; storage object retained |
| Mutations on archived inspection | Blocked (409); read/list allowed |
| Audit expectations | `AttachmentUploaded`, `AttachmentUpdated`, `AttachmentArchived`, `AttachmentRestored` |

**Permissions:** `inspection_attachment:read`, `create`, `update`, `archive`, `restore`

---

## Access control

**Customer:** `customer:read`, `customer:create`, `customer:update`, `customer:archive`, `customer:restore`

**Project:** `project:read`, `project:create`, `project:update`, `project:change_status`, `project:archive`, `project:restore`

See `docs/infrastructure/TENANT_ISOLATION.md`.

---

## Repository rules

Every query must include `companyId: tenant.companyId`. Cross-tenant access returns `TENANT_RESOURCE_NOT_FOUND` (HTTP 404).
