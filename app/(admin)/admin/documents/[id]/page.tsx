import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentForm } from "@/components/admin/document-form";
import { getDocumentForAdmin } from "@/lib/admin/documents";
import { listTagsForAdmin } from "@/lib/admin/overview";
import { loadEditor } from "@/lib/admin/recovery";
import type { SearchParams } from "@/lib/admin/filters";

export const metadata: Metadata = {
  title: "编辑文档",
  robots: { index: false, follow: false },
};

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
};

export default async function EditDocumentPage({ params, searchParams }: Props) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const numericId = Number(id);

  if (!Number.isSafeInteger(numericId) || numericId <= 0) notFound();

  const [doc, tags, editor] = await Promise.all([
    getDocumentForAdmin(numericId),
    listTagsForAdmin(),
    loadEditor(numericId, query),
  ]);
  if (!doc) notFound();

  return (
    <DocumentForm
      key={`${doc.id}-${query.copy ?? ""}-${query.revision ?? ""}`}
      editor={editor}
      mode="edit"
      initial={doc}
      availableTags={tags.map((tag) => tag.name)}
    />
  );
}
