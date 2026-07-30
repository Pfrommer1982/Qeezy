-- CreateEnum
CREATE TYPE "InspectionStatus" AS ENUM ('DRAFT', 'READY', 'REOPENED');

-- CreateEnum
CREATE TYPE "InspectionAreaType" AS ENUM ('ROOM', 'HALL', 'STAIRCASE', 'EXTERIOR', 'FACADE', 'CEILING_ZONE', 'OTHER');

-- CreateEnum
CREATE TYPE "SurfaceType" AS ENUM ('WALL', 'CEILING', 'FLOOR', 'DOOR', 'WINDOW_FRAME', 'WINDOW', 'SKIRTING_BOARD', 'RADIATOR', 'STAIR', 'FACADE', 'WOODWORK', 'OTHER');

-- CreateEnum
CREATE TYPE "SubstrateType" AS ENUM ('PLASTER', 'PLASTERBOARD', 'CONCRETE', 'BRICK', 'WOOD', 'METAL', 'PLASTIC', 'EXISTING_PAINT', 'WALLPAPER', 'GLASS', 'UNKNOWN', 'OTHER');

-- CreateEnum
CREATE TYPE "SurfaceCondition" AS ENUM ('GOOD', 'FAIR', 'POOR', 'DAMAGED', 'CONTAMINATED', 'MOISTURE_SUSPECTED', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "IntendedWork" AS ENUM ('CLEAN', 'DEGREASE', 'SAND', 'SCRAPE', 'REPAIR', 'FILL', 'PRIME', 'APPLY_BASE_COAT', 'APPLY_FINISH_COAT', 'REMOVE_WALLPAPER', 'APPLY_WALLPAPER', 'SEAL', 'CAULK', 'PROTECT', 'OTHER');

-- CreateEnum
CREATE TYPE "MeasurementMode" AS ENUM ('RECTANGLE', 'LINEAR', 'COUNT', 'MANUAL_AREA', 'MANUAL_LENGTH', 'MANUAL_COUNT');

-- CreateEnum
CREATE TYPE "MeasurementUnit" AS ENUM ('M2', 'M', 'PIECE');

-- CreateEnum
CREATE TYPE "DeductionType" AS ENUM ('DOOR', 'WINDOW', 'OPENING', 'CUSTOM');

-- CreateTable
CREATE TABLE "inspections" (
    "id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "InspectionStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "inspection_date" DATE,
    "inspector_name" TEXT,
    "general_notes" TEXT,
    "access_notes" TEXT,
    "customer_present" BOOLEAN,
    "archived_at" TIMESTAMP(3),
    "ready_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inspections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inspection_areas" (
    "id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "inspection_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "area_type" "InspectionAreaType" NOT NULL,
    "floor_level" TEXT,
    "sequence" INTEGER NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inspection_areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inspection_surfaces" (
    "id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "inspection_area_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "surface_type" "SurfaceType" NOT NULL,
    "substrate_type" "SubstrateType" NOT NULL,
    "condition" "SurfaceCondition" NOT NULL,
    "intendedWork" "IntendedWork"[],
    "measurement_mode" "MeasurementMode" NOT NULL,
    "width" DECIMAL(12,3),
    "height" DECIMAL(12,3),
    "length" DECIMAL(12,3),
    "count" INTEGER NOT NULL DEFAULT 1,
    "manual_quantity" DECIMAL(12,3),
    "unit" "MeasurementUnit" NOT NULL,
    "gross_quantity" DECIMAL(12,3) NOT NULL,
    "deduction_quantity" DECIMAL(12,3) NOT NULL DEFAULT 0,
    "net_quantity" DECIMAL(12,3) NOT NULL,
    "notes" TEXT,
    "sequence" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inspection_surfaces_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "surface_deductions" (
    "id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "inspection_surface_id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "deduction_type" "DeductionType" NOT NULL,
    "width" DECIMAL(12,3) NOT NULL,
    "height" DECIMAL(12,3) NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "quantity" DECIMAL(12,3) NOT NULL,
    "sequence" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "surface_deductions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "inspections_company_id_idx" ON "inspections"("company_id");

-- CreateIndex
CREATE INDEX "inspections_company_id_id_idx" ON "inspections"("company_id", "id");

-- CreateIndex
CREATE INDEX "inspections_company_id_project_id_idx" ON "inspections"("company_id", "project_id");

-- CreateIndex
CREATE INDEX "inspections_company_id_project_id_archived_at_idx" ON "inspections"("company_id", "project_id", "archived_at");

-- CreateIndex
CREATE INDEX "inspections_company_id_status_idx" ON "inspections"("company_id", "status");

-- CreateIndex
CREATE INDEX "inspection_areas_company_id_inspection_id_idx" ON "inspection_areas"("company_id", "inspection_id");

-- CreateIndex
CREATE INDEX "inspection_areas_inspection_id_sequence_idx" ON "inspection_areas"("inspection_id", "sequence");

-- CreateIndex
CREATE INDEX "inspection_surfaces_company_id_inspection_area_id_idx" ON "inspection_surfaces"("company_id", "inspection_area_id");

-- CreateIndex
CREATE INDEX "inspection_surfaces_inspection_area_id_sequence_idx" ON "inspection_surfaces"("inspection_area_id", "sequence");

-- CreateIndex
CREATE INDEX "surface_deductions_company_id_inspection_surface_id_idx" ON "surface_deductions"("company_id", "inspection_surface_id");

-- CreateIndex
CREATE INDEX "surface_deductions_inspection_surface_id_sequence_idx" ON "surface_deductions"("inspection_surface_id", "sequence");

-- AddForeignKey
ALTER TABLE "inspections" ADD CONSTRAINT "inspections_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inspections" ADD CONSTRAINT "inspections_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inspection_areas" ADD CONSTRAINT "inspection_areas_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "inspections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inspection_surfaces" ADD CONSTRAINT "inspection_surfaces_inspection_area_id_fkey" FOREIGN KEY ("inspection_area_id") REFERENCES "inspection_areas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "surface_deductions" ADD CONSTRAINT "surface_deductions_inspection_surface_id_fkey" FOREIGN KEY ("inspection_surface_id") REFERENCES "inspection_surfaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;
