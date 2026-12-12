import type { Metadata } from "next";
import { DocList } from "@/components/site/doc-list";
import { PageContainer } from "@/components/site/doc-layout";
import { searchDocuments } from "@/lib/docs";
import { requestSite } from "@/lib/request-site";

export const metadata: Metadata = {
  title: "搜索",
  description: "搜索技术方案和文章。",
};

export const instant = false;

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const results = query ? await searchDocuments(await requestSite(), query) : [];

  return (
    <PageContainer>
      <header className="mb-8">
        <h1 className="text-[30px] font-semibold leading-[1.32] tracking-[-0.02em] text-balance text-heading">
          搜索
        </h1>
        <p className="mt-3 text-[15.5px] leading-[1.7] text-muted">
          在标题、摘要和正文中查找关键词。
        </p>
        <form action="/search" method="get" className="mt-6 flex max-w-xl gap-2">
          <input
            name="q"
            defaultValue={query}
            placeholder="输入关键词…"
            aria-label="搜索关键词"
            className="h-10 min-w-0 flex-1 rounded-[10px] border border-border bg-bg px-3 text-[14px] text-fg outline-none transition-colors placeholder:text-muted focus:border-accent"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-[10px] border border-border bg-bg px-4 text-[14px] text-fg transition-colors hover:border-control-3 hover:bg-surface-2"
          >
            搜索
          </button>
        </form>
      </header>

      {query ? (
        <>
          <p className="mb-4 text-[14px] text-muted">
            「{query}」找到 {results.length} 篇内容
          </p>
          <DocList docs={results} empty="没有找到匹配的内容。" />
        </>
      ) : (
        <p className="text-[14px] text-muted">输入关键词开始搜索。</p>
      )}
    </PageContainer>
  );
}
