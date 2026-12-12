import type { Metadata } from "next";
import { DocumentForm } from "@/components/admin/document-form";
import { listTagsForAdmin } from "@/lib/admin/overview";
import type { DocType } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "新建文档",
  robots: { index: false, follow: false },
};

export const instant = false;

type Props = {
  searchParams: Promise<{ type?: string }>;
};

export default async function NewDocumentPage({ searchParams }: Props) {
  const [params, tags] = await Promise.all([searchParams, listTagsForAdmin()]);
  const defaultType: DocType =
    params.type === "article" ? "article" : "solution";

  return (
    <DocumentForm
      mode="create"
      defaultType={defaultType}
      availableTags={tags.map((tag) => tag.name)}
    />
  );
}
