-- Slice 8: Inspection photos and attachments

CREATE TABLE "inspection_attachments" (
    "id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "inspection_id" TEXT,
    "inspection_area_id" TEXT,
    "inspection_surface_id" TEXT,
    "storage_path" TEXT NOT NULL,
    "original_filename" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "file_extension" TEXT NOT NULL,
    "file_size" INTEGER NOT NULL,
    "image_width" INTEGER,
    "image_height" INTEGER,
    "uploaded_by_user_id" TEXT NOT NULL,
    "caption" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "upload_completed_at" TIMESTAMP(3),
    "archived_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inspection_attachments_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "inspection_attachments_company_id_id_idx" ON "inspection_attachments"("company_id", "id");
CREATE INDEX "inspection_attachments_company_id_inspection_id_idx" ON "inspection_attachments"("company_id", "inspection_id");
CREATE INDEX "inspection_attachments_company_id_inspection_area_id_idx" ON "inspection_attachments"("company_id", "inspection_area_id");
CREATE INDEX "inspection_attachments_company_id_inspection_surface_id_idx" ON "inspection_attachments"("company_id", "inspection_surface_id");
CREATE INDEX "inspection_attachments_company_id_inspection_id_archived_at_idx" ON "inspection_attachments"("company_id", "inspection_id", "archived_at");

ALTER TABLE "inspection_attachments" ADD CONSTRAINT "inspection_attachments_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "inspection_attachments" ADD CONSTRAINT "inspection_attachments_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "inspections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "inspection_attachments" ADD CONSTRAINT "inspection_attachments_inspection_area_id_fkey" FOREIGN KEY ("inspection_area_id") REFERENCES "inspection_areas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "inspection_attachments" ADD CONSTRAINT "inspection_attachments_inspection_surface_id_fkey" FOREIGN KEY ("inspection_surface_id") REFERENCES "inspection_surfaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;
