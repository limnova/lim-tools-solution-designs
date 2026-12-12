import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/site/doc-layout";
import { getNavigation } from "@/lib/docs";
import { requestSite } from "@/lib/request-site";

export const metadata: Metadata = {
  title: "标签",
  description: "按主题浏览技术方案和文章。",
};

export const instant = false;

export default async function TagsPage() {
  const { tags: tagList } = await getNavigation(await requestSite());

  return (
    <PageContainer>
      <header className="mb-8">
        <h1 className="text-[30px] font-semibold leading-[1.32] tracking-[-0.02em] text-balance text-heading">
          标签
        </h1>
        <p className="mt-3 max-w-[640px] text-[15.5px] leading-[1.7] text-muted">
          按主题聚合内容。标签页只统计已发布的文档。
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {tagList.map((tag) => (
          <Link
            key={tag.slug}
            href={`/tags/${tag.slug}`}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-bg px-3 py-1 text-[13px] text-fg transition-colors hover:border-control-3 hover:bg-surface-2"
          >
            {tag.name}
            <span className="text-[12px] tabular-nums text-muted">
              {tag.count}
            </span>
          </Link>
        ))}
        {tagList.length === 0 && (
          <p className="text-[14px] text-muted">还没有标签。</p>
        )}
      </div>
    </PageContainer>
  );
}
