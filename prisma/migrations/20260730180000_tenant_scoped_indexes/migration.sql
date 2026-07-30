-- Composite indexes for tenant-scoped lookups (Slice 4).
CREATE INDEX IF NOT EXISTS "customers_company_id_id_idx" ON "customers" ("company_id", "id");
CREATE INDEX IF NOT EXISTS "projects_company_id_id_idx" ON "projects" ("company_id", "id");
