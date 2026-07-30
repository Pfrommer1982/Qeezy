-- Expand ProjectStatus enum (new values for project lifecycle)
ALTER TYPE "ProjectStatus" ADD VALUE IF NOT EXISTS 'INTAKE';
ALTER TYPE "ProjectStatus" ADD VALUE IF NOT EXISTS 'INSPECTION_PENDING';
ALTER TYPE "ProjectStatus" ADD VALUE IF NOT EXISTS 'READY_FOR_ESTIMATE';
ALTER TYPE "ProjectStatus" ADD VALUE IF NOT EXISTS 'COMPLETED';
ALTER TYPE "ProjectStatus" ADD VALUE IF NOT EXISTS 'CANCELLED';

-- Rename ProjectType to ProjectWorkType
ALTER TYPE "ProjectType" RENAME TO "ProjectWorkType";

-- Add new project columns
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "reference" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "title" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "work_type" "ProjectWorkType";
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "site_street" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "site_house_number" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "site_house_number_addition" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "site_postal_code" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "site_city" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "site_country" TEXT NOT NULL DEFAULT 'NL';
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "contact_name" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "contact_email" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "contact_phone" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "desired_start_date" DATE;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "desired_completion_date" DATE;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "internal_notes" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "archived_at" TIMESTAMP(3);

-- Migrate legacy name/address/type into new columns
UPDATE "projects"
SET
  "title" = COALESCE("title", "name"),
  "work_type" = COALESCE("work_type", "type"),
  "site_street" = COALESCE("site_street", "address")
WHERE "name" IS NOT NULL OR "address" IS NOT NULL OR "type" IS NOT NULL;

WITH numbered AS (
  SELECT
    "id",
    ROW_NUMBER() OVER (PARTITION BY "company_id" ORDER BY "created_at", "id") AS rn
  FROM "projects"
  WHERE "reference" IS NULL
)
UPDATE "projects" AS p
SET "reference" = 'PRJ-2026-' || LPAD(n.rn::TEXT, 6, '0')
FROM numbered AS n
WHERE p."id" = n."id";

UPDATE "projects" SET "title" = 'Untitled project' WHERE "title" IS NULL;
UPDATE "projects" SET "reference" = 'PRJ-2026-000001' WHERE "reference" IS NULL;

ALTER TABLE "projects" ALTER COLUMN "reference" SET NOT NULL;
ALTER TABLE "projects" ALTER COLUMN "title" SET NOT NULL;

ALTER TABLE "projects" DROP COLUMN IF EXISTS "name";
ALTER TABLE "projects" DROP COLUMN IF EXISTS "address";
ALTER TABLE "projects" DROP COLUMN IF EXISTS "type";

-- Company-scoped reference counter (yearly reset)
CREATE TABLE IF NOT EXISTS "project_reference_counters" (
  "company_id" TEXT NOT NULL,
  "year" INTEGER NOT NULL,
  "last_value" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "project_reference_counters_pkey" PRIMARY KEY ("company_id", "year")
);

ALTER TABLE "project_reference_counters"
  ADD CONSTRAINT "project_reference_counters_company_id_fkey"
  FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "project_reference_counters" ("company_id", "year", "last_value")
SELECT
  "company_id",
  2026,
  GREATEST(
    COALESCE(MAX(CAST(NULLIF(REGEXP_REPLACE("reference", '^PRJ-[0-9]+-', ''), '') AS INTEGER)), 0),
    COUNT(*)::INTEGER
  )
FROM "projects"
WHERE "reference" LIKE 'PRJ-2026-%'
GROUP BY "company_id"
ON CONFLICT ("company_id", "year") DO UPDATE
SET "last_value" = GREATEST("project_reference_counters"."last_value", EXCLUDED."last_value");

CREATE UNIQUE INDEX IF NOT EXISTS "projects_company_id_reference_key" ON "projects"("company_id", "reference");
CREATE INDEX IF NOT EXISTS "projects_company_id_id_idx" ON "projects"("company_id", "id");
CREATE INDEX IF NOT EXISTS "projects_company_id_customer_id_idx" ON "projects"("company_id", "customer_id");
CREATE INDEX IF NOT EXISTS "projects_company_id_archived_at_idx" ON "projects"("company_id", "archived_at");
CREATE INDEX IF NOT EXISTS "projects_company_id_status_idx" ON "projects"("company_id", "status");
CREATE INDEX IF NOT EXISTS "projects_company_id_created_at_idx" ON "projects"("company_id", "created_at");
CREATE INDEX IF NOT EXISTS "projects_company_id_reference_idx" ON "projects"("company_id", "reference");
CREATE INDEX IF NOT EXISTS "projects_company_id_title_idx" ON "projects"("company_id", "title");
