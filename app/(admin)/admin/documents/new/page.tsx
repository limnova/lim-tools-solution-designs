import type { Metadata } from "next";
import { DocumentForm } from "@/components/admin/document-form";

export const metadata: Metadata = {
  title: "新建文档",
  robots: { index: false, follow: false },
};

export const instant = false;

export default function NewDocumentPage() {
  return <DocumentForm mode="create" />;
}
