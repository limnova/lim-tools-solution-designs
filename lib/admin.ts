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
  summary: string;
  status: "draft" | "published";
  meta: DocumentMeta;
  publishedAt: string | null;
  createdAt: string;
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
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  tagNames: string[];
  meta: DocumentMeta;
};

export type AdminTagItem = {
  id: number;
  name: string;
  slug: string;
  totalCount: number;
  publishedCount: number;
  draftCount: number;
};

export type AdminQuickDoc = {
  id: number;
  title: string;
  slug: string;
  type: DocType;
  status: "draft" | "published";
};

export type AdminShellData = {
  counts: {
    totalDocs: number;
    solutionCount: number;
    articleCount: number;
    publishedCount: number;
    draftCount: number;
    tagCount: number;
  };
  quickDocs: AdminQuickDoc[];
};

export type PhaseBucket = {
  phase: string;
  count: number;
};

export type AdminDashboardData = {
  counts: AdminShellData["counts"];
  recentDocs: AdminDocumentSummary[];
  draftDocs: AdminDocumentSummary[];
  phaseDistribution: PhaseBucket[];
  topTags: AdminTagItem[];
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
      summary: documents.summary,
      status: documents.status,
      meta: documents.meta,
      publishedAt: documents.publishedAt,
      createdAt: documents.createdAt,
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
    summary: row.summary,
    status: row.status,
    meta: row.meta,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    tags: tagMap.get(row.id) ?? [],
  }));
}

export async function listTagsForAdmin(): Promise<AdminTagItem[]> {
  const rows = await db
    .select({
      id: tags.id,
      name: tags.name,
      slug: tags.slug,
      docId: documents.id,
      docStatus: documents.status,
    })
    .from(tags)
    .leftJoin(documentTags, eq(documentTags.tagId, tags.id))
    .leftJoin(documents, eq(documents.id, documentTags.documentId))
    .orderBy(tags.name);

  const map = new Map<number, AdminTagItem>();

  for (const row of rows) {
    let item = map.get(row.id);
    if (!item) {
      item = {
        id: row.id,
        name: row.name,
        slug: row.slug,
        totalCount: 0,
        publishedCount: 0,
        draftCount: 0,
      };
      map.set(row.id, item);
    }

    if (row.docId !== null) {
      item.totalCount += 1;
      if (row.docStatus === "published") {
        item.publishedCount += 1;
      } else if (row.docStatus === "draft") {
        item.draftCount += 1;
      }
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.totalCount - a.totalCount || a.name.localeCompare(b.name, "zh-CN"),
  );
}

export async function getAdminShellData(): Promise<AdminShellData> {
  const [docRows, tagRows] = await Promise.all([
    db
      .select({
        id: documents.id,
        title: documents.title,
        slug: documents.slug,
        type: documents.type,
        status: documents.status,
      })
      .from(documents)
      .orderBy(desc(documents.updatedAt)),
    db.select({ id: tags.id }).from(tags),
  ]);

  let solutionCount = 0;
  let articleCount = 0;
  let publishedCount = 0;
  let draftCount = 0;

  for (const doc of docRows) {
    if (doc.type === "solution") solutionCount += 1;
    else articleCount += 1;

    if (doc.status === "published") publishedCount += 1;
    else draftCount += 1;
  }

  return {
    counts: {
      totalDocs: docRows.length,
      solutionCount,
      articleCount,
      publishedCount,
      draftCount,
      tagCount: tagRows.length,
    },
    quickDocs: docRows,
  };
}

const KNOWN_PHASES = ["设计稿", "评审中", "已落地", "已下线", "未设置"] as const;

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const [allDocs, allTags] = await Promise.all([
    listDocumentsForAdmin(),
    listTagsForAdmin(),
  ]);

  let solutionCount = 0;
  let articleCount = 0;
  let publishedCount = 0;
  let draftCount = 0;

  const phaseMap = new Map<string, number>();
  for (const phase of KNOWN_PHASES) {
    phaseMap.set(phase, 0);
  }

  for (const doc of allDocs) {
    if (doc.type === "solution") {
      solutionCount += 1;
      const phase = doc.meta.phase?.trim() || "未设置";
      phaseMap.set(phase, (phaseMap.get(phase) ?? 0) + 1);
    } else {
      articleCount += 1;
    }

    if (doc.status === "published") publishedCount += 1;
    else draftCount += 1;
  }

  const phaseDistribution: PhaseBucket[] = Array.from(phaseMap.entries()).map(
    ([phase, count]) => ({ phase, count }),
  );

  return {
    counts: {
      totalDocs: allDocs.length,
      solutionCount,
      articleCount,
      publishedCount,
      draftCount,
      tagCount: allTags.length,
    },
    recentDocs: allDocs.slice(0, 6),
    draftDocs: allDocs.filter((doc) => doc.status === "draft").slice(0, 5),
    phaseDistribution,
    topTags: allTags.slice(0, 12),
  };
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
    publishedAt: row.publishedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    tagNames: tagMap.get(row.id) ?? [],
    meta: row.meta,
  };
}
