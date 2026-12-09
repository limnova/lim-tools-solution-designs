import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentForm } from "@/components/admin/document-form";
import { getDocumentForAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "编辑文档",
  robots: { index: false, follow: false },
};

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditDocumentPage({ params }: Props) {
  const { id } = await params;
  const numericId = Number(id);

  if (!Number.isSafeInteger(numericId) || numericId <= 0) notFound();

  const doc = await getDocumentForAdmin(numericId);
  if (!doc) notFound();

  return <DocumentForm mode="edit" initial={doc} />;
}
