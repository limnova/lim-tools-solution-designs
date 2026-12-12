import type { Metadata } from "next";
import { DocumentsTable } from "@/components/admin/documents-table";
import { listDocumentsForAdmin } from "@/lib/admin/documents";
import { getAdminShellData, listTagsForAdmin } from "@/lib/admin/overview";
import { parseFilters, type SearchParams } from "@/lib/admin/filters";
export const metadata: Metadata = {
  title: "文档管理",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminDocumentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const filters = parseFilters(await searchParams);
  const [result, tags, { counts }] = await Promise.all([
    listDocumentsForAdmin(filters),
    listTagsForAdmin(),
    getAdminShellData(filters.site || undefined),
  ]);
  return (
    <DocumentsTable
      {...result}
      filters={filters}
      counts={counts}
      allTags={tags.map((t) => t.name)}
    />
  );
}
