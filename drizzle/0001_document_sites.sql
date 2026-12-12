CREATE TYPE "public"."document_site" AS ENUM('personal', 'company');--> statement-breakpoint
DROP INDEX "documents_slug_key";--> statement-breakpoint
DROP INDEX "documents_type_status_published_idx";--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "site" "document_site" DEFAULT 'personal' NOT NULL;--> statement-breakpoint
-- Match the original sample bodies so a reused slug alone never moves a document.
UPDATE "documents" SET "site" = 'company'
WHERE ("slug", md5("content")) IN (
  ('event-driven-orders', '6c1df9daec8efca53d3cdc321082e32f'),
  ('next-cache-components', '969a87f3a7d29a420a8303d43fffa7b4')
);--> statement-breakpoint
CREATE UNIQUE INDEX "documents_site_slug_key" ON "documents" USING btree ("site","slug");--> statement-breakpoint
CREATE INDEX "documents_site_status_type_published_idx" ON "documents" USING btree ("site","status","type","published_at" DESC NULLS LAST);
