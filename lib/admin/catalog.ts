import "server-only";
import { and, desc, eq, isNull, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { documents, documentTags, tags, activity } from "@/db/schema";
import { requireAdmin } from "./access";
import { publicDocumentUrl, siteOrigins, type Site } from "@/lib/sites";
import { brokenLinks } from "./link-check";

export async function catalog(site: Site) {
  await requireAdmin();
  const [rows, moves, publicTags] = await Promise.all([
    db.select({
      id: documents.id, title: documents.title, type: documents.type, slug: documents.slug,
      site: documents.site, status: documents.status,
      content: sql<string>`case when ${documents.site} = ${site} then ${documents.content} else '' end`,
      meta: documents.meta, sortOrder: documents.sortOrder,
    }).from(documents).where(isNull(documents.deletedAt))
      .orderBy(documents.sortOrder, desc(documents.publishedAt), desc(documents.id)),
    db.select({ source: activity.previousUrl, id: activity.documentId })
      .from(activity).where(isNotNull(activity.previousUrl)).orderBy(activity.id),
    db.selectDistinct({ site: documents.site, slug: tags.slug })
      .from(documentTags).innerJoin(tags, eq(tags.id, documentTags.tagId))
      .innerJoin(documents, eq(documents.id, documentTags.documentId))
      .where(and(isNull(documents.deletedAt), eq(documents.status, "published"))),
  ]);
  const published = rows.filter((row) => row.status === "published");
  const current = new Map(published.map((row) => [row.id, publicDocumentUrl(row)]));
  const addresses = new Set(current.values());
  for (const tag of publicTags) addresses.add(siteOrigins[tag.site] + "/tags/" + tag.slug);
  const destinations = new Map<string, string>();
  for (const { source, id } of moves) {
    if (source) destinations.set(source, current.get(id) ?? "");
  }
  const oldLinks = [...destinations].filter(([source]) =>
    source.startsWith(siteOrigins[site] + "/") && !addresses.has(source));
  const docs = rows.filter((row) => row.site === site);
  const broken = brokenLinks(docs, addresses, destinations);
  return { docs, oldLinks, broken };
}
