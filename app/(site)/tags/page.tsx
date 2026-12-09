import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/site/doc-layout";
import { getAllTags } from "@/lib/docs";

export const metadata: Metadata = {
  title: "标签",
  description: "按主题浏览技术方案和文章。",
};

export const instant = false;

export default async function TagsPage() {
  const tagList = await getAllTags();

  return (
    <PageContainer>
      <header className="border-b border-border pb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-fg">标签</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-muted">
          按主题聚合内容。标签页只统计已发布的文档。
        </p>
      </header>

      <div className="mt-8 flex flex-wrap gap-2.5">
        {tagList.map((tag) => (
          <Link
            key={tag.slug}
            href={`/tags/${tag.slug}`}
            className="inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-1.5 text-[13px] text-fg transition-colors hover:bg-subtle"
          >
            {tag.name}
            <span className="text-[11px] tabular-nums text-muted">
              {tag.count}
            </span>
          </Link>
        ))}
        {tagList.length === 0 && (
          <p className="text-sm text-muted">还没有标签。</p>
        )}
      </div>
    </PageContainer>
  );
}
