import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { io } from "next/cache";
import { strToU8, zipSync } from "fflate";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { assets, documentAssets, documents, documentTags, tags } from "@/db/schema";
import { SITE_IDS } from "@/lib/sites";
import { allowedTypes } from "@/lib/admin/files";
import { assetPath } from "@/lib/admin/asset-links";

export async function GET(request: Request) {
  await io();
  if (!(await auth())?.user) return new Response(null, { status: 401 });
  const site = z.enum(SITE_IDS).safeParse(new URL(request.url).searchParams.get("site"));
  if (!site.success) return new Response(null, { status: 400 });

  const scope = and(eq(documents.site, site.data), isNull(documents.deletedAt));
  const { docs, files, links } = await db.transaction(async (tx) => {
    const docs = await tx.select().from(documents).where(scope).orderBy(documents.id);
    const files = await tx.selectDistinctOn([assets.id], {
      key: assets.key, mime: assets.mime, name: assets.name, data: assets.data,
    }).from(assets).innerJoin(documentAssets, eq(assets.key, documentAssets.assetKey))
      .innerJoin(documents, eq(documents.id, documentAssets.documentId)).where(scope);
    const links = await tx.select({ id: documents.id, tag: tags.name }).from(documents)
      .innerJoin(documentTags, eq(documents.id, documentTags.documentId))
      .innerJoin(tags, eq(tags.id, documentTags.tagId)).where(scope);
    return { docs, files, links };
  }, { isolationLevel: "repeatable read", accessMode: "read only" });

  const archive: Record<string, Uint8Array> = {};
  const resources = files.map(({ key, name, mime, data }) => {
    const path = "assets/" + key + "." + allowedTypes[mime as keyof typeof allowedTypes];
    archive[path] = data;
    return { key, name, mime, path };
  });
  const paths = new Map(resources.map((file) => [assetPath(file.key), "../" + file.path]));
  const records = docs.map(({ content, ...doc }) => {
    const path = doc.type + "/" + doc.slug + ".md";
    archive[path] = strToU8(content.replace(/\/api\/assets\/[a-f0-9-]{36}/gi,
      (url) => paths.get(url.toLowerCase()) ?? url));
    return { ...doc, path, tags: links.filter((link) => link.id === doc.id).map((link) => link.tag) };
  });
  archive["manifest.json"] = strToU8(JSON.stringify({ documents: records, resources }, null, 2));
  return new Response(new Uint8Array(zipSync(archive, { level: 1 })), {
    headers: {
      "Content-Type": "application/zip", "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="blueprint-${site.data}.zip"`,
    },
  });
}
