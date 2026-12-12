import "server-only";
import { and, count, desc, eq, ilike, inArray, isNull, or, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import type { Site } from "./sites";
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
  solution: { slug: string; title: string } | null;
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
  project?: string | null;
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
    project: row.project || undefined,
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

function publishedOn(site: Site) {
  return and(eq(documents.site, site), eq(documents.status, "published"), isNull(documents.deletedAt));
}

async function publishedRows(site: Site): Promise<PublishedRow[]> {
  return db
    .select({
      project: sql<string | null>`${documents.meta}->>'project'`,
      id: documents.id,
      type: documents.type,
      slug: documents.slug,
      title: documents.title,
      summary: documents.summary,
      publishedAt: documents.publishedAt,
      updatedAt: documents.updatedAt,
    })
    .from(documents)
    .where(publishedOn(site))
    .orderBy(documents.sortOrder, desc(documents.publishedAt), desc(documents.createdAt), desc(documents.id));
}

async function tagCounts(site: Site): Promise<NavTag[]> {
  const rows = await db
    .select({
      slug: tags.slug,
      name: tags.name,
      total: count(documents.id),
    })
    .from(tags)
    .innerJoin(documentTags, eq(documentTags.tagId, tags.id))
    .innerJoin(documents, eq(documents.id, documentTags.documentId))
    .where(publishedOn(site))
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

export async function getNavigation(site: Site): Promise<Navigation> {
  "use cache";
  cacheLife("hours");
  cacheTag(DOCS_TAG);

  const [rows, tagList] = await Promise.all([publishedRows(site), tagCounts(site)]);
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

export async function getDocument(
  site: Site,
  type: DocType,
  slug: string,
): Promise<DocumentRecord | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(DOCS_TAG, `doc:${site}:${type}:${slug}`);

  const [row] = await db
    .select()
    .from(documents)
    .where(
      and(
        eq(documents.type, type),
        eq(documents.slug, slug),
        publishedOn(site),
      ),
    )
    .limit(1);

  if (!row) return null;

  const [tagMap, related] = await Promise.all([
    tagsForDocuments([row.id]),
    row.solutionId ? db.select({ slug: documents.slug, title: documents.title })
      .from(documents).where(and(eq(documents.id, row.solutionId),
        eq(documents.type, "solution"), publishedOn(site))) : [],
  ]);

  return {
    solution: related[0] ?? null,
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
  site: Site,
  type: DocType,
  slug: string,
): Promise<{ prev?: NavDocument; next?: NavDocument }> {
  const navigation = await getNavigation(site);
  const nav = type === "solution" ? navigation.solutions : navigation.articles;
  const index = nav.findIndex((row) => row.slug === slug);
  if (index === -1) return {};

  return {
    prev: index > 0 ? nav[index - 1] : undefined,
    next: index < nav.length - 1 ? nav[index + 1] : undefined,
  };
}

export async function getTagPage(site: Site, tagSlug: string): Promise<{
  tag: DocumentTagRef;
  documents: NavDocument[];
} | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(DOCS_TAG, `tag:${site}:${tagSlug}`);

  const rows = await db
    .select({
      tagName: tags.name,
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
    .innerJoin(tags, eq(tags.id, documentTags.tagId))
    .where(and(eq(tags.slug, tagSlug), publishedOn(site)))
    .orderBy(documents.sortOrder, desc(documents.publishedAt), desc(documents.createdAt), desc(documents.id));

  if (!rows.length) return null;
  const tagMap = await tagsForDocuments(rows.map((row) => row.id));

  return {
    tag: { name: rows[0].tagName, slug: tagSlug },
    documents: navFromRows(rows, tagMap),
  };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

export async function searchDocuments(site: Site, query: string): Promise<NavDocument[]> {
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
        publishedOn(site),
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
