import type { Metadata } from "next";
import { DocList } from "@/components/site/doc-list";
import { PageContainer } from "@/components/site/doc-layout";
import { getDocumentsByType } from "@/lib/docs";

export const metadata: Metadata = {
  title: "技术方案",
  description: "架构设计、系统改造和技术选型的方案记录。",
};

export const instant = false;

export default async function SolutionsPage() {
  const docs = await getDocumentsByType("solution");

  return (
    <PageContainer>
      <header className="border-b border-border pb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-fg">技术方案</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-muted">
          每个方案记录背景、目标、设计、取舍和上线计划。重点不是结论，而是为什么这样选。
        </p>
      </header>
      <div className="mt-8">
        <DocList docs={docs} empty="还没有发布技术方案。" />
      </div>
    </PageContainer>
  );
}
