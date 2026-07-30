# Sprint 2 — Slice 8 Validation Report

**Inspection Photos & Attachments**

Version: 1.0  
Date: 2026-07-30  
Status: **Complete**

---

## 1. Executive summary

Slice 8 delivers tenant-safe inspection file attachments with Supabase Storage (private bucket), direct client upload via signed URLs, metadata in PostgreSQL, Dutch UI on the inspection editor, permissions, events, unit tests, and E2E vertical flow. No AI, OCR, or image analysis. Attachments belong to exactly one owner: Inspection, Area, or Surface.

---

## 2. Files created

**Database**
- `prisma/migrations/20260730230000_inspection_attachments/migration.sql`

**Domain / infrastructure**
- `app/types/attachment.ts`
- `app/lib/attachment/attachment.errors.ts`
- `app/lib/attachment/attachment.mime.ts`
- `app/lib/attachment/attachment.path.ts`
- `app/lib/attachment/attachment.validation.ts`
- `app/lib/attachment/attachment.port.ts`
- `app/lib/attachment/prisma.attachment.adapter.ts`
- `app/lib/attachment/prisma.attachment-inspection.adapter.ts`
- `app/lib/storage/storage.port.ts`
- `app/lib/storage/supabase.storage.adapter.ts`
- `app/lib/storage/in-memory.storage.adapter.ts`

**Services**
- `app/services/attachment/attachment.repository.ts`
- `app/services/attachment/attachment.service.ts`
- `server/utils/attachment-services.ts`
- `server/utils/attachment-route-error.ts`
- `server/utils/attachment-route-error-map.ts`
- `server/utils/e2e-attachments.ts`

**API**
- `server/api/inspections/[id]/attachments/index.get.ts`
- `server/api/inspections/[id]/attachments/upload.post.ts`
- `server/api/inspections/[id]/attachments/complete.post.ts`
- `server/api/attachments/[id].get.ts`
- `server/api/attachments/[id].patch.ts`
- `server/api/attachments/[id]/archive.post.ts`
- `server/api/attachments/[id]/restore.post.ts`
- `server/api/attachments/[id]/signed-url.get.ts`
- `server/api/e2e/storage/upload.put.ts`
- `server/api/e2e/storage/download.get.ts`

**UI**
- `app/composables/useAttachments.ts`
- `app/features/inspections/InspectionAttachmentsPanel.vue`
- `app/features/inspections/AttachmentThumbnail.vue`

**Tests**
- `tests/unit/attachment/attachment.mime.test.ts`
- `tests/unit/attachment/attachment.path.test.ts`
- `tests/unit/attachment/attachment.validation.test.ts`
- `tests/unit/attachment/attachment.permissions.test.ts`
- `tests/e2e/attachments.spec.ts`

**Documentation**
- `docs/architecture/SLICE_8_VALIDATION_REPORT.md`

---

## 3. Files modified

- `prisma/schema.prisma` — `InspectionAttachment` model + relations
- `app/types/permissions.ts` — `inspection_attachment:*` permissions
- `app/services/authorization/permissions.ts` — role matrix
- `app/services/events/event-bus.ts` — attachment events
- `app/features/inspections/InspectionEditor.vue` — attachment panels
- `app/features/inspections/inspection-editor.types.ts` — `InspectionAttachmentContext`
- `app/pages/inspections/[id].vue` — attachment wiring
- `i18n/locales/nl.ts`, `i18n/locales/en.ts` — attachment copy
- `nuxt.config.ts`, `.env.example` — storage bucket config

---

## 4. Database changes

**Table:** `inspection_attachments`

| Column | Type | Notes |
|--------|------|-------|
| id | cuid | PK |
| company_id | FK | tenant scope |
| inspection_id | FK nullable | exactly one owner |
| inspection_area_id | FK nullable | exactly one owner |
| inspection_surface_id | FK nullable | exactly one owner |
| storage_path | text | immutable |
| original_filename | text | |
| mime_type | text | |
| file_extension | text | |
| file_size | int | bytes |
| image_width/height | int nullable | set on complete |
| uploaded_by_user_id | text | |
| caption | text nullable | |
| sort_order | int | |
| upload_completed_at | timestamp nullable | pending until complete |
| archived_at | timestamp nullable | soft archive only |

**Indexes:** company+id, company+inspection, company+area, company+surface, company+inspection+archived

---

## 5. Storage architecture

**Provider:** Supabase Storage (private bucket `inspection-attachments`)

**Path strategy (tenant-safe, no user input in paths):**

| Owner | Path pattern |
|-------|--------------|
| Inspection | `{companyId}/{inspectionId}/{attachmentId}.{ext}` |
| Area | `{companyId}/{inspectionId}/areas/{areaId}/{attachmentId}.{ext}` |
| Surface | `{companyId}/{inspectionId}/surfaces/{surfaceId}/{attachmentId}.{ext}` |

**Rules:**
- Private bucket — never public URLs
- Signed upload URL on create; signed download URL on preview (1h TTL)
- Storage object retained on attachment archive (no hard delete)
- E2E uses in-memory storage adapter with `/api/e2e/storage/*` endpoints

**Env:** `SUPABASE_STORAGE_BUCKET` (default `inspection-attachments`), `SUPABASE_SERVICE_ROLE_KEY`

---

## 6. Upload flow

```
Client → POST /api/inspections/:id/attachments/upload
       → server validates mime/size/owner
       → creates attachment row (upload_completed_at = null)
       → returns signed upload URL + attachmentId

Client → PUT file directly to Supabase (or E2E mock endpoint)

Client → POST /api/inspections/:id/attachments/complete { attachmentId, imageWidth?, imageHeight? }
       → server verifies object exists + size match
       → sets upload_completed_at
       → emits AttachmentUploaded
```

No anonymous uploads. No byte proxy through Nitro in production.

---

## 7. Security review

| Attack | Result |
|--------|--------|
| Wrong tenant attachment ID | 404 |
| Wrong owner (area/surface not under inspection) | 404 |
| Path traversal in storage path | Rejected at validation |
| Fake mime / extension mismatch | 400 |
| Oversized file (declared size) | 400 |
| Multiple owners in create input | Resolved to exactly one FK |
| Forged companyId | Ignored (from TenantContext) |
| Forged storagePath on update | Immutable — not accepted |
| Public bucket access | Not used |
| Upload to archived inspection | 409 |
| List/read attachments on archived inspection | Allowed (read-only) |

---

## 8. Permission matrix

| Role | read | create | update | archive | restore |
|------|------|--------|--------|---------|---------|
| OWNER | ✅ | ✅ | ✅ | ✅ | ✅ |
| ADMIN | ✅ | ✅ | ✅ | ✅ | ✅ |
| ESTIMATOR | ✅ | ✅ | ✅ | ✅ | ✅ |
| FIELD | ✅ | ✅ | ✅ | ❌ | ❌ |

Unknown roles fail closed via `TenantAuthorizationService`.

---

## 9. API summary

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/api/inspections/:id/attachments` | List attachments (incl. nested area/surface) |
| POST | `/api/inspections/:id/attachments/upload` | Create row + signed upload URL |
| POST | `/api/inspections/:id/attachments/complete` | Finalize upload |
| GET | `/api/attachments/:id` | Get metadata |
| PATCH | `/api/attachments/:id` | Update caption/sortOrder |
| POST | `/api/attachments/:id/archive` | Soft archive |
| POST | `/api/attachments/:id/restore` | Restore |
| GET | `/api/attachments/:id/signed-url` | Preview/download URL |

---

## 10. UI summary

Inspection editor (`/inspections/:id`) includes attachment panels at three levels:

1. **Inspection** — global attachments card
2. **Area** — per expanded area section
3. **Surface** — per surface card

Features: upload (jpg/jpeg/png/webp/heic/pdf), thumbnail preview, caption edit, archive, open in new tab via signed URL. Permission-gated via `useTenantCapabilities()`.

---

## 11. Test results

| Suite | Result |
|-------|--------|
| Unit: attachment mime | ✅ |
| Unit: attachment path | ✅ |
| Unit: attachment validation | ✅ |
| Unit: attachment permissions | ✅ |
| E2E: attachments vertical flow | ✅ chromium + mobile |
| E2E: full suite `--workers=1` | ✅ **39 passed**, **1 skipped** |

**Integration note:** Listing attachments on archived inspections is read-only (required for restore flow compatibility with Slice 7).

---

## 12. Quality gate

| Gate | Result |
|------|--------|
| `pnpm lint` | ✅ |
| `pnpm test` | ✅ 231 tests (50 files) |
| `pnpm build` | ✅ |
| `pnpm exec playwright test --workers=1` | ✅ 39 passed, 1 intentional skip |

---

## 13. Known limitations

- No hard delete API or storage cleanup job
- No attachment reorder UI drag-and-drop (sortOrder via API only)
- No moving attachments between owners
- HEIC preview depends on browser support
- Supabase bucket must be created manually in project dashboard
- No offline upload queue
- No AI analysis (deferred to Slice 9)

---

## 14. Self-review

- Exactly-one-owner enforced in validation + DB nullable FKs
- Storage paths generated server-side from attachmentId — never from client filename
- E2E mock store isolated; in-memory storage reset per process
- Read vs mutate inspection checks separated to avoid breaking archived inspection restore (Slice 7 integration fix)
- Slice 9 not started; no AI/OCR/vision code added

**Slice 8 complete.**
