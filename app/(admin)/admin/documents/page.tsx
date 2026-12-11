import type { Metadata } from "next";
import { DocumentsTable } from "@/components/admin/documents-table";
import { listDocumentsForAdmin, listTagsForAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "文档管理",
  robots: { index: false, follow: false },
};

export const instant = false;

type Props = {
  searchParams: Promise<{
    type?: string;
    status?: string;
    phase?: string;
    tag?: string;
    q?: string;
  }>;
};

export default async function AdminDocumentsPage({ searchParams }: Props) {
  const [params, docs, tags] = await Promise.all([
    searchParams,
    listDocumentsForAdmin(),
    listTagsForAdmin(),
  ]);

  const filterKey = `${params.type ?? ""}|${params.status ?? ""}|${params.phase ?? ""}|${params.tag ?? ""}|${params.q ?? ""}`;

  return (
    <DocumentsTable
      key={filterKey}
      docs={docs}
      allTags={tags.map((tag) => tag.name)}
      initialFilters={params}
    />
  );
}
