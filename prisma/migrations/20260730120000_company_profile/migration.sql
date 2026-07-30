-- CreateEnum
CREATE TYPE "OnboardingStatus" AS ENUM ('PENDING', 'COMPLETE');

-- AlterTable
ALTER TABLE "companies" ADD COLUMN "slug" TEXT,
ADD COLUMN "email" TEXT,
ADD COLUMN "phone" TEXT,
ADD COLUMN "website" TEXT,
ADD COLUMN "street" TEXT,
ADD COLUMN "house_number" TEXT,
ADD COLUMN "postal_code" TEXT,
ADD COLUMN "city" TEXT,
ADD COLUMN "country" TEXT NOT NULL DEFAULT 'NL',
ADD COLUMN "vat_number" TEXT,
ADD COLUMN "chamber_of_commerce_number" TEXT,
ADD COLUMN "logo_url" TEXT,
ADD COLUMN "onboarding_status" "OnboardingStatus" NOT NULL DEFAULT 'PENDING';

-- Backfill existing development rows before enforcing NOT NULL constraints.
UPDATE "companies"
SET
  "slug" = 'demo-schildersbedrijf',
  "email" = 'demo@qeezy.dev',
  "country" = 'NL',
  "onboarding_status" = 'COMPLETE'
WHERE "slug" IS NULL;

ALTER TABLE "companies" ALTER COLUMN "slug" SET NOT NULL;
ALTER TABLE "companies" ALTER COLUMN "email" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "companies_slug_key" ON "companies"("slug");
