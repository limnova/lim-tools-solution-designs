import type { Metadata } from "next";
import { DocList } from "@/components/site/doc-list";
import { PageContainer } from "@/components/site/doc-layout";
import { getNavigation } from "@/lib/docs";
import { requestSite } from "@/lib/request-site";

export const metadata: Metadata = {
  title: "文章",
  description: "工程实践、阅读笔记和零散的技术想法。",
};

export const instant = false;

export default async function ArticlesPage() {
  const { articles: docs } = await getNavigation(await requestSite());

  return (
    <PageContainer>
      <header className="mb-8">
        <h1 className="text-[30px] font-semibold leading-[1.32] tracking-[-0.02em] text-balance text-heading">
          文章
        </h1>
        <p className="mt-3 max-w-[640px] text-[15.5px] leading-[1.7] text-muted">
          比方案更轻一些。可以是某个问题的排查过程，也可以是一本书、一个工具留下的笔记。
        </p>
      </header>
      <DocList docs={docs} empty="还没有发布文章。" />
    </PageContainer>
  );
}
