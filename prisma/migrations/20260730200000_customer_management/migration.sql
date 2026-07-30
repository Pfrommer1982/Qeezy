-- Customer management schema (Slice 5).

CREATE TYPE "CustomerType" AS ENUM ('PRIVATE', 'BUSINESS');

ALTER TABLE "customers" ADD COLUMN "type" "CustomerType" NOT NULL DEFAULT 'PRIVATE';
ALTER TABLE "customers" ADD COLUMN "display_name" TEXT;
ALTER TABLE "customers" ADD COLUMN "first_name" TEXT;
ALTER TABLE "customers" ADD COLUMN "last_name" TEXT;
ALTER TABLE "customers" ADD COLUMN "company_name" TEXT;
ALTER TABLE "customers" ADD COLUMN "secondary_phone" TEXT;
ALTER TABLE "customers" ADD COLUMN "street" TEXT;
ALTER TABLE "customers" ADD COLUMN "house_number" TEXT;
ALTER TABLE "customers" ADD COLUMN "house_number_addition" TEXT;
ALTER TABLE "customers" ADD COLUMN "postal_code" TEXT;
ALTER TABLE "customers" ADD COLUMN "city" TEXT;
ALTER TABLE "customers" ADD COLUMN "country" TEXT NOT NULL DEFAULT 'NL';
ALTER TABLE "customers" ADD COLUMN "archived_at" TIMESTAMP(3);

UPDATE "customers"
SET
  "display_name" = "name",
  "street" = "address"
WHERE "display_name" IS NULL;

UPDATE "customers"
SET "display_name" = 'Onbekende klant'
WHERE "display_name" IS NULL OR TRIM("display_name") = '';

ALTER TABLE "customers" ALTER COLUMN "display_name" SET NOT NULL;

ALTER TABLE "customers" DROP COLUMN "name";
ALTER TABLE "customers" DROP COLUMN "address";

CREATE INDEX IF NOT EXISTS "customers_company_id_archived_at_idx" ON "customers" ("company_id", "archived_at");
CREATE INDEX IF NOT EXISTS "customers_company_id_display_name_idx" ON "customers" ("company_id", "display_name");
CREATE INDEX IF NOT EXISTS "customers_company_id_created_at_idx" ON "customers" ("company_id", "created_at");
