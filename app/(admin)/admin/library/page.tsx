import { count, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { documents, assets, documentAssets } from "@/db/schema";
import { requireAdmin } from "@/lib/admin/access";
import { Library } from "@/components/admin/library";
import { requestSite } from "@/lib/request-site";

export const instant = false;
export const metadata = { title: "导入与附件", robots: { index: false, follow: false } };

export default async function LibraryPage() {
  await requireAdmin();
  const [site, paths, files] = await Promise.all([
    requestSite(),
    db.select({ site: documents.site, slug: documents.slug }).from(documents),
    db.select({ name: assets.name, key: assets.key, mime: assets.mime,
      size: sql<number>`octet_length(${assets.data})`, references: count(documentAssets.documentId),
    }).from(assets).leftJoin(documentAssets, eq(assets.key, documentAssets.assetKey))
      .groupBy(assets.id).orderBy(desc(assets.id)),
  ]);
  return <Library initialSite={site} paths={paths} files={files} />;
}
