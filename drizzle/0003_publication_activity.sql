CREATE TYPE "public"."activity_type" AS ENUM('create', 'edit', 'publish', 'withdraw', 'move', 'trash', 'restore', 'purge');--> statement-breakpoint
CREATE TABLE "document_activity" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "document_activity_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"document_id" bigint NOT NULL,
	"action" "activity_type" NOT NULL,
	"title" text NOT NULL,
	"site" "document_site" NOT NULL,
	"type" "document_type" NOT NULL,
	"slug" text NOT NULL,
	"previous_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "document_activity_document_idx" ON "document_activity" USING btree ("document_id","id" DESC NULLS LAST);