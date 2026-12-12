import type { Metadata } from "next";
import { DocumentForm } from "@/components/admin/document-form";
import { listTagsForAdmin } from "@/lib/admin/overview";
import type { DocType } from "@/lib/navigation";
import { parseFilters, type SearchParams } from "@/lib/admin/filters";
import { requestSite } from "@/lib/request-site";
import { loadEditor } from "@/lib/admin/recovery";

export const metadata: Metadata = {
  title: "新建文档",
  robots: { index: false, follow: false },
};

export const instant = false;

type Props = {
  searchParams: Promise<SearchParams>;
};

export default async function NewDocumentPage({ searchParams }: Props) {
  const [params, tags] = await Promise.all([searchParams, listTagsForAdmin()]);
  const defaultType: DocType =
    params.type === "article" ? "article" : "solution";
  const editor = await loadEditor(null, params);

  return (
    <DocumentForm
      key={String(params.copy ?? "new")}
      editor={editor}
      mode="create"
      defaultSite={parseFilters(params).site || (await requestSite())}
      defaultType={defaultType}
      availableTags={tags.map((tag) => tag.name)}
    />
  );
}
