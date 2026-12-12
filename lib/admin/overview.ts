import "server-only";
import { cache } from "react";
import { and, count, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { documentTags, documents, tags } from "@/db/schema";
import { requireAdmin } from "./access";
import { PHASES } from "./filters";
import type { Site } from "@/lib/sites";

export async function listTagsForAdmin(limit?: number) {
  await requireAdmin();
  const totalCount = count(documents.id);
  const query = db
    .select({
      id: tags.id,
      name: tags.name,
      slug: tags.slug,
      totalCount,
      publishedSites: sql<Site[]>`coalesce(
        json_agg(distinct ${documents.site} order by ${documents.site})
        filter (where ${documents.status}='published'), '[]'::json
      )`,
      publishedCount: sql<number>`count(*) filter (where ${documents.status}='published')::int`,
      draftCount: sql<number>`count(*) filter (where ${documents.status}='draft')::int`,
    })
    .from(tags)
    .leftJoin(documentTags, eq(tags.id, documentTags.tagId))
    .leftJoin(documents, and(eq(documentTags.documentId, documents.id), isNull(documents.deletedAt)))
    .groupBy(tags.id)
    .orderBy(desc(totalCount), tags.name);
  return limit ? query.limit(limit) : query;
}

// React cache is scoped to one request, shared by the layout and dashboard.
export const getAdminShellData = cache(async (site?: Site) => {
  await requireAdmin();
  const [counts] = await db
    .select({
      totalDocs: count(),
      solutionCount: sql<number>`count(*) filter (where ${documents.type}='solution')::int`,
      articleCount: sql<number>`count(*) filter (where ${documents.type}='article')::int`,
      publishedCount: sql<number>`count(*) filter (where ${documents.status}='published')::int`,
      draftCount: sql<number>`count(*) filter (where ${documents.status}='draft')::int`,
      tagCount: sql<number>`(select count(*)::int from ${tags})`,
    })
    .from(documents)
    .where(and(isNull(documents.deletedAt), site ? eq(documents.site, site) : undefined));
  return { counts };
});

export async function getAdminDashboardData() {
  await requireAdmin();
  const phase = sql<string>`coalesce(nullif(trim(${documents.meta}->>'phase'),''),'未设置')`;
  const recent = (draftsOnly = false) =>
    db
      .select({
        id: documents.id,
        site: documents.site,
        title: documents.title,
        slug: documents.slug,
        type: documents.type,
        status: documents.status,
        updatedAt: documents.updatedAt,
      })
      .from(documents)
      .where(and(isNull(documents.deletedAt), draftsOnly ? eq(documents.status, "draft") : undefined))
      .orderBy(desc(documents.updatedAt), desc(documents.id));
  const [{ counts }, recentDocs, draftDocs, phases, topTags] =
    await Promise.all([
      getAdminShellData(),
      recent().limit(6),
      recent(true).limit(5),
      db
        .select({ phase, count: count() })
        .from(documents)
        .where(and(eq(documents.type, "solution"), isNull(documents.deletedAt)))
        .groupBy(phase),
      listTagsForAdmin(12),
    ]);
  const buckets = new Map<string, number>(PHASES.map((name) => [name, 0]));
  for (const row of phases) buckets.set(row.phase, row.count);
  return {
    counts,
    recentDocs,
    draftDocs,
    phaseDistribution: Array.from(buckets, ([phase, count]) => ({
      phase,
      count,
    })),
    topTags,
  };
}
