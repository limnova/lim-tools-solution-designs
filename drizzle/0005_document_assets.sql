CREATE TABLE "assets" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "assets_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"key" uuid DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"mime" text NOT NULL,
	"data" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assets_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "document_assets" (
	"document_id" bigint NOT NULL,
	"asset_key" uuid NOT NULL,
	CONSTRAINT "document_assets_document_id_asset_key_pk" PRIMARY KEY("document_id","asset_key")
);
--> statement-breakpoint
ALTER TABLE "document_assets" ADD CONSTRAINT "document_assets_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_assets" ADD CONSTRAINT "document_assets_asset_key_assets_key_fk" FOREIGN KEY ("asset_key") REFERENCES "public"."assets"("key") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "document_assets_key_idx" ON "document_assets" USING btree ("asset_key");