import "server-only";
import { and, count, desc, eq, ilike, inArray, or } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import {
  documentTags,
  documents,
  tags,
  type DocumentMeta,
} from "@/db/schema";
import type {
  DocType,
  Navigation,
  NavDocument,
  NavTag,
} from "@/lib/navigation";

export const DOCS_CACHE_TAG = "docs";
const DOCS_TAG = DOCS_CACHE_TAG;

export type DocumentTagRef = {
  name: string;
  slug: string;
};

export type DocumentRecord = {
  id: number;
  type: DocType;
  slug: string;
  title: string;
  summary: string;
  content: string;
  meta: DocumentMeta;
  publishedAt: string | null;
  updatedAt: string;
  tags: DocumentTagRef[];
};

type PublishedRow = {
  id: number;
  type: DocType;
  slug: string;
  title: string;
  summary: string;
  publishedAt: Date | null;
  updatedAt: Date;
};

function toNavDocument(row: PublishedRow, tag?: string | null): NavDocument {
  return {
    slug: row.slug,
    title: row.title,
    type: row.type,
    summary: row.summary,
    tag: tag ?? null,
  };
}

async function tagsForDocuments(
  ids: number[],
): Promise<Map<number, DocumentTagRef[]>> {
  const map = new Map<number, DocumentTagRef[]>();
  if (ids.length === 0) return map;

  const rows = await db
    .select({
      documentId: documentTags.documentId,
      name: tags.name,
      slug: tags.slug,
    })
    .from(documentTags)
    .innerJoin(tags, eq(documentTags.tagId, tags.id))
    .where(inArray(documentTags.documentId, ids))
    .orderBy(tags.name);

  for (const row of rows) {
    const list = map.get(row.documentId) ?? [];
    list.push({ name: row.name, slug: row.slug });
    map.set(row.documentId, list);
  }

  return map;
}

async function publishedRows(type?: DocType): Promise<PublishedRow[]> {
  return db
    .select({
      id: documents.id,
      type: documents.type,
      slug: documents.slug,
      title: documents.title,
      summary: documents.summary,
      publishedAt: documents.publishedAt,
      updatedAt: documents.updatedAt,
    })
    .from(documents)
    .where(
      type
        ? and(eq(documents.status, "published"), eq(documents.type, type))
        : eq(documents.status, "published"),
    )
    .orderBy(desc(documents.publishedAt), desc(documents.createdAt));
}

async function tagCounts(): Promise<NavTag[]> {
  const rows = await db
    .select({
      slug: tags.slug,
      name: tags.name,
      total: count(documents.id),
    })
    .from(tags)
    .innerJoin(documentTags, eq(documentTags.tagId, tags.id))
    .innerJoin(documents, eq(documents.id, documentTags.documentId))
    .where(eq(documents.status, "published"))
    .groupBy(tags.id, tags.slug, tags.name)
    .orderBy(desc(count(documents.id)), tags.name);

  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    count: Number(row.total),
  }));
}

function navFromRows(
  rows: PublishedRow[],
  tagMap: Map<number, DocumentTagRef[]>,
): NavDocument[] {
  return rows.map((row) =>
    toNavDocument(row, tagMap.get(row.id)?.[0]?.name),
  );
}

export async function getNavigation(): Promise<Navigation> {
  "use cache";
  cacheLife("hours");
  cacheTag(DOCS_TAG);

  const [rows, tagList] = await Promise.all([publishedRows(), tagCounts()]);
  const tagMap = await tagsForDocuments(rows.map((row) => row.id));

  return {
    solutions: navFromRows(
      rows.filter((row) => row.type === "solution"),
      tagMap,
    ),
    articles: navFromRows(
      rows.filter((row) => row.type === "article"),
      tagMap,
    ),
    tags: tagList,
  };
}

export async function getDocumentsByType(
  type: DocType,
): Promise<NavDocument[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(DOCS_TAG);

  const rows = await publishedRows(type);
  const tagMap = await tagsForDocuments(rows.map((row) => row.id));
  return navFromRows(rows, tagMap);
}

export async function getDocument(
  type: DocType,
  slug: string,
): Promise<DocumentRecord | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(DOCS_TAG, `doc:${type}:${slug}`);

  const [row] = await db
    .select()
    .from(documents)
    .where(
      and(
        eq(documents.type, type),
        eq(documents.slug, slug),
        eq(documents.status, "published"),
      ),
    )
    .limit(1);

  if (!row) return null;

  const tagMap = await tagsForDocuments([row.id]);

  return {
    id: row.id,
    type: row.type,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    content: row.content,
    meta: row.meta,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    updatedAt: row.updatedAt.toISOString(),
    tags: tagMap.get(row.id) ?? [],
  };
}

export async function getAdjacentDocuments(
  type: DocType,
  slug: string,
): Promise<{ prev?: NavDocument; next?: NavDocument }> {
  "use cache";
  cacheLife("hours");
  cacheTag(DOCS_TAG);

  const rows = await publishedRows(type);
  const index = rows.findIndex((row) => row.slug === slug);
  if (index === -1) return {};

  const tagMap = await tagsForDocuments(rows.map((row) => row.id));
  const nav = navFromRows(rows, tagMap);

  return {
    prev: index > 0 ? nav[index - 1] : undefined,
    next: index < nav.length - 1 ? nav[index + 1] : undefined,
  };
}

export async function getAllTags(): Promise<NavTag[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(DOCS_TAG);

  return tagCounts();
}

export async function getTagPage(tagSlug: string): Promise<{
  tag: DocumentTagRef;
  documents: NavDocument[];
} | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(DOCS_TAG, `tag:${tagSlug}`);

  const [tag] = await db
    .select({ id: tags.id, name: tags.name, slug: tags.slug })
    .from(tags)
    .where(eq(tags.slug, tagSlug))
    .limit(1);

  if (!tag) return null;

  const rows = await db
    .select({
      id: documents.id,
      type: documents.type,
      slug: documents.slug,
      title: documents.title,
      summary: documents.summary,
      publishedAt: documents.publishedAt,
      updatedAt: documents.updatedAt,
    })
    .from(documents)
    .innerJoin(documentTags, eq(documentTags.documentId, documents.id))
    .where(
      and(
        eq(documentTags.tagId, tag.id),
        eq(documents.status, "published"),
      ),
    )
    .orderBy(desc(documents.publishedAt), desc(documents.createdAt));

  const tagMap = await tagsForDocuments(rows.map((row) => row.id));

  return {
    tag: { name: tag.name, slug: tag.slug },
    documents: navFromRows(rows, tagMap),
  };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

export async function searchDocuments(query: string): Promise<NavDocument[]> {
  const pattern = `%${escapeLike(query)}%`;

  const rows = await db
    .select({
      id: documents.id,
      type: documents.type,
      slug: documents.slug,
      title: documents.title,
      summary: documents.summary,
      publishedAt: documents.publishedAt,
      updatedAt: documents.updatedAt,
    })
    .from(documents)
    .where(
      and(
        eq(documents.status, "published"),
        or(
          ilike(documents.title, pattern),
          ilike(documents.summary, pattern),
          ilike(documents.content, pattern),
        ),
      ),
    )
    .orderBy(desc(documents.publishedAt), desc(documents.createdAt))
    .limit(8);

  const tagMap = await tagsForDocuments(rows.map((row) => row.id));
  return navFromRows(rows, tagMap);
}
