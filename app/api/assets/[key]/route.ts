import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { assets, documentAssets, documents } from "@/db/schema";
import { auth } from "@/auth";
import { requestSite } from "@/lib/request-site";

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!z.uuid().safeParse(key).success) return new Response(null, { status: 404 });
  const site = await requestSite();
  const [publication] = await db.select({ id: documents.id }).from(documentAssets)
    .innerJoin(documents, eq(documents.id, documentAssets.documentId))
    .where(and(eq(documentAssets.assetKey, key), eq(documents.site, site),
      eq(documents.status, "published"), isNull(documents.deletedAt))).limit(1);
  if (!publication && !(await auth())?.user) return new Response(null, { status: 404 });

  const [asset] = await db.select().from(assets).where(eq(assets.key, key));
  if (!asset) return new Response(null, { status: 404 });
  const disposition = asset.mime.startsWith("image/") ? "inline" : "attachment";
  return new Response(new Uint8Array(asset.data), {
    headers: {
      "Content-Type": asset.mime,
      "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(asset.name)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
