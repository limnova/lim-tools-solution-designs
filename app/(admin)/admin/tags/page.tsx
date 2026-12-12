import type { Metadata } from "next";
import { TagsManager } from "@/components/admin/tags-manager";
import { listTagsForAdmin } from "@/lib/admin/overview";

export const metadata: Metadata = {
  title: "标签管理",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminTagsPage() {
  const tags = await listTagsForAdmin();
  return <TagsManager tags={tags} />;
}
