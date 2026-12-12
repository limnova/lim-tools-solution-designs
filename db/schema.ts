import { relations } from "drizzle-orm";
import {
  type AnyPgColumn,
  customType,
  bigint,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Drizzle schema. Define tables here with `pgTable` from `drizzle-orm/pg-core`.
 * Generate migrations with `pnpm db:generate`; they are written to ./drizzle.
 */

export const documentType = pgEnum("document_type", ["solution", "article"]);
export const documentStatus = pgEnum("document_status", ["draft", "published"]);
export const documentSite = pgEnum("document_site", ["personal", "company"]);

export type DocumentMeta = {
  project?: string;
  /** Solution-only fields. */
  version?: string;
  phase?: string;
  author?: string;
};

export const documents = pgTable(
  "documents",
  {
    id: bigint("id", { mode: "number" })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    site: documentSite("site").notNull().default("personal"),
    solutionId: bigint("solution_id", { mode: "number" })
      .references((): AnyPgColumn => documents.id, { onDelete: "set null" }),
    type: documentType("type").notNull(),
    sortOrder: integer("sort_order"),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull().default(""),
    content: text("content").notNull(),
    status: documentStatus("status").notNull().default("draft"),
    meta: jsonb("meta").$type<DocumentMeta>().notNull().default({}),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("documents_site_slug_key").on(table.site, table.slug),
    index("documents_deleted_at_idx").on(table.deletedAt),
    index("documents_solution_idx").on(table.solutionId),
    index("documents_site_status_type_published_idx").on(
      table.site,
      table.status,
      table.type,
      table.publishedAt.desc(),
    ),
  ],
);

export const tags = pgTable(
  "tags",
  {
    id: bigint("id", { mode: "number" })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
  },
  (table) => [uniqueIndex("tags_slug_key").on(table.slug)],
);

export const documentTags = pgTable(
  "document_tags",
  {
    documentId: bigint("document_id", { mode: "number" })
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    tagId: bigint("tag_id", { mode: "number" })
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.documentId, table.tagId] }),
    // The composite PK covers document_id lookups; tag_id needs its own index.
    index("document_tags_tag_id_idx").on(table.tagId),
  ],
);

export const documentsRelations = relations(documents, ({ many }) => ({
  documentTags: many(documentTags),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  documentTags: many(documentTags),
}));

export const documentTagsRelations = relations(documentTags, ({ one }) => ({
  document: one(documents, {
    fields: [documentTags.documentId],
    references: [documents.id],
  }),
  tag: one(tags, {
    fields: [documentTags.tagId],
    references: [tags.id],
  }),
}));

export type Document = typeof documents.$inferSelect;
export type NewDocument = typeof documents.$inferInsert;
export type Tag = typeof tags.$inferSelect;

const binary = customType<{ data: Buffer }>({ dataType: () => "bytea" });

export const assets = pgTable("assets", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  key: uuid("key").notNull().unique().defaultRandom(),
  name: text("name").notNull(),
  mime: text("mime").notNull(),
  data: binary("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const documentAssets = pgTable("document_assets", {
  documentId: bigint("document_id", { mode: "number" }).notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  assetKey: uuid("asset_key").notNull().references(() => assets.key, { onDelete: "restrict" }),
}, (table) => [
  primaryKey({ columns: [table.documentId, table.assetKey] }),
  index("document_assets_key_idx").on(table.assetKey),
]);

export const activityType = pgEnum("activity_type", [
  "create", "edit", "publish", "withdraw", "move", "trash", "restore", "purge",
]);

// Preserve the target address and document number even after permanent deletion.
export const activity = pgTable("document_activity", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  documentId: bigint("document_id", { mode: "number" }).notNull(),
  action: activityType("action").notNull(),
  title: text("title").notNull(),
  site: documentSite("site").notNull(),
  type: documentType("type").notNull(),
  slug: text("slug").notNull(),
  previousUrl: text("previous_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("document_activity_document_idx").on(table.documentId, table.id.desc())]);

// Working copies may be incomplete. They never participate in publication queries.
export type EditorFields = Pick<Document, "site" | "type" | "slug" | "title" | "summary" | "content" | "status"> & {
  tags: string;
  solutionId?: number | null;
  sortOrder?: string;
  project: string;
  version: string;
  phase: string;
};

export const workingCopies = pgTable("working_copies", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  token: uuid("token").notNull().unique(),
  documentId: bigint("document_id", { mode: "number" })
    .references(() => documents.id, { onDelete: "cascade" }),
  fields: jsonb("fields").$type<EditorFields>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("working_copies_document_idx").on(table.documentId)]);

export const revisions = pgTable("document_revisions", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  documentId: bigint("document_id", { mode: "number" }).notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  fields: jsonb("fields").$type<EditorFields>().notNull(),
  savedAt: timestamp("saved_at", { withTimezone: true }).notNull(),
}, (table) => [index("document_revisions_document_idx").on(table.documentId, table.id.desc())]);
