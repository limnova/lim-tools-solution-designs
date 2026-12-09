import type { Metadata } from "next";
import { DocList } from "@/components/site/doc-list";
import { PageContainer } from "@/components/site/doc-layout";
import { getDocumentsByType } from "@/lib/docs";

export const metadata: Metadata = {
  title: "文章",
  description: "工程实践、阅读笔记和零散的技术想法。",
};

export const instant = false;

export default async function ArticlesPage() {
  const docs = await getDocumentsByType("article");

  return (
    <PageContainer>
      <header className="border-b border-border pb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-fg">文章</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-muted">
          比方案更轻一些。可以是某个问题的排查过程，也可以是一本书、一个工具留下的笔记。
        </p>
      </header>
      <div className="mt-8">
        <DocList docs={docs} empty="还没有发布文章。" />
      </div>
    </PageContainer>
  );
}
