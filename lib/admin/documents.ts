import "server-only";
import { desc, eq, inArray, isNull, sql, count, and, exists } from "drizzle-orm";
import { db } from "@/db";
import { documentTags, documents, tags } from "@/db/schema";
import type { Filters } from "./filters";
import { requireAdmin } from "./access";
import type { AdminDocument, AdminDocumentSummary } from "./types";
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

export async function listDocumentsForAdmin(filters: Filters) {
  await requireAdmin();
  const { type, status, phase, q, tag, size, sort } = filters;
  const tagged = (condition: ReturnType<typeof sql>) =>
    exists(
      db
        .select({ id: documentTags.documentId })
        .from(documentTags)
        .innerJoin(tags, eq(documentTags.tagId, tags.id))
        .where(and(eq(documentTags.documentId, documents.id), condition)),
    );
  const where = and(
    isNull(documents.deletedAt),
    filters.site ? eq(documents.site, filters.site) : undefined,
    type ? eq(documents.type, type) : undefined,
    status ? eq(documents.status, status) : undefined,
    phase
      ? sql`coalesce(nullif(trim(${documents.meta}->>'phase'),''),'未设置')=${phase}`
      : undefined,
    tag ? tagged(eq(tags.name, tag)) : undefined,
    q
      ? sql`(strpos(lower(concat_ws(' ',${documents.title},${documents.slug},${documents.summary},${documents.meta}->>'project',${documents.meta}->>'version')),lower(${q}))>0
 or ${tagged(sql`strpos(lower(${tags.name}),lower(${q}))>0`)})`
      : undefined,
  );
  const [{ total }] = await db
    .select({ total: count() })
    .from(documents)
    .where(where);
  const page = Math.min(filters.page, Math.max(1, Math.ceil(total / size)));
  const order =
    sort === "title_asc"
      ? documents.title
      : desc(
          sort === "created_desc" ? documents.createdAt : documents.updatedAt,
        );
  const rows = await db
    .select({
      id: documents.id,
      site: documents.site,
      type: documents.type,
      title: documents.title,
      slug: documents.slug,
      status: documents.status,
      meta: documents.meta,
      updatedAt: documents.updatedAt,
    })
    .from(documents)
    .where(where)
    .orderBy(order, desc(documents.id))
    .limit(size)
    .offset((page - 1) * size);

  const tagMap = await tagNamesForDocuments(rows.map((row) => row.id));

  const docs: AdminDocumentSummary[] = rows.map((row) => ({
    id: row.id,
    site: row.site,
    type: row.type,
    title: row.title,
    slug: row.slug,
    status: row.status,
    meta: row.meta,
    updatedAt: row.updatedAt.toISOString(),
    tags: tagMap.get(row.id) ?? [],
  }));
  return { docs, page, total };
}

export async function getDocumentForAdmin(
  id: number,
): Promise<AdminDocument | null> {
  await requireAdmin();
  const [row] = await db
    .select()
    .from(documents)
    .where(and(eq(documents.id, id), isNull(documents.deletedAt)))
    .limit(1);

  if (!row) return null;

  const tagMap = await tagNamesForDocuments([row.id]);

  return {
    id: row.id,
    solutionId: row.solutionId,
    sortOrder: row.sortOrder,
    site: row.site,
    type: row.type,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    content: row.content,
    status: row.status,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    tagNames: tagMap.get(row.id) ?? [],
    meta: row.meta,
  };
}
