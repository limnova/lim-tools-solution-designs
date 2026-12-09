import type { Metadata } from "next";
import { DocList } from "@/components/site/doc-list";
import { PageContainer } from "@/components/site/doc-layout";
import { searchDocuments } from "@/lib/docs";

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
  const results = query ? await searchDocuments(query) : [];

  return (
    <PageContainer>
      <header className="border-b border-border pb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-fg">搜索</h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">
          在标题、摘要和正文中查找关键词。
        </p>
        <form action="/search" method="get" className="mt-5 flex max-w-xl gap-2">
          <input
            name="q"
            defaultValue={query}
            placeholder="输入关键词…"
            aria-label="搜索关键词"
            className="h-10 min-w-0 flex-1 rounded-md border border-border bg-bg px-3 text-sm text-fg outline-none transition-colors placeholder:text-muted focus:border-accent"
          />
          <button
            type="submit"
            className="rounded-md bg-fg px-4 text-[13px] font-medium text-bg transition-opacity hover:opacity-85"
          >
            搜索
          </button>
        </form>
      </header>

      <div className="mt-8">
        {query ? (
          <>
            <p className="mb-4 text-[13px] text-muted">
              「{query}」找到 {results.length} 篇内容
            </p>
            <DocList docs={results} empty="没有找到匹配的内容。" />
          </>
        ) : (
          <p className="text-sm text-muted">输入关键词开始搜索。</p>
        )}
      </div>
    </PageContainer>
  );
}
