ALTER TABLE "documents" ADD COLUMN "solution_id" bigint;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_solution_id_documents_id_fk" FOREIGN KEY ("solution_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "documents_solution_idx" ON "documents" USING btree ("solution_id");