import "server-only";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  documentTags,
  documents,
  tags,
  type DocumentMeta,
} from "@/db/schema";
import type { DocType } from "@/lib/navigation";

export type AdminDocumentSummary = {
  id: number;
  type: DocType;
  title: string;
  slug: string;
  status: "draft" | "published";
  updatedAt: string;
  tags: string[];
};

export type AdminDocument = {
  id: number;
  type: DocType;
  title: string;
  slug: string;
  summary: string;
  content: string;
  status: "draft" | "published";
  updatedAt: string;
  tagNames: string[];
  meta: DocumentMeta;
};

async function tagNamesForDocuments(
  ids: number[],
): Promise<Map<number, string[]>> {
  const map = new Map<number, string[]>();
  if (ids.length === 0) return map;

  const rows = await db
    .select({ documentId: documentTags.documentId, name: tags.name })
    .from(documentTags)
    .innerJoin(tags, eq(documentTags.tagId, tags.id))
    .where(inArray(documentTags.documentId, ids))
    .orderBy(tags.name);

  for (const row of rows) {
    const list = map.get(row.documentId) ?? [];
    list.push(row.name);
    map.set(row.documentId, list);
  }

  return map;
}

export async function listDocumentsForAdmin(): Promise<
  AdminDocumentSummary[]
> {
  const rows = await db
    .select({
      id: documents.id,
      type: documents.type,
      title: documents.title,
      slug: documents.slug,
      status: documents.status,
      updatedAt: documents.updatedAt,
    })
    .from(documents)
    .orderBy(desc(documents.updatedAt));

  const tagMap = await tagNamesForDocuments(rows.map((row) => row.id));

  return rows.map((row) => ({
    id: row.id,
    type: row.type,
    title: row.title,
    slug: row.slug,
    status: row.status,
    updatedAt: row.updatedAt.toISOString(),
    tags: tagMap.get(row.id) ?? [],
  }));
}

export async function getDocumentForAdmin(
  id: number,
): Promise<AdminDocument | null> {
  const [row] = await db
    .select()
    .from(documents)
    .where(eq(documents.id, id))
    .limit(1);

  if (!row) return null;

  const tagMap = await tagNamesForDocuments([row.id]);

  return {
    id: row.id,
    type: row.type,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    content: row.content,
    status: row.status,
    updatedAt: row.updatedAt.toISOString(),
    tagNames: tagMap.get(row.id) ?? [],
    meta: row.meta,
  };
}
