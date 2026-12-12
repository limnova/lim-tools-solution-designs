import type { Metadata } from "next";
import { DocList } from "@/components/site/doc-list";
import { PageContainer } from "@/components/site/doc-layout";
import { getNavigation } from "@/lib/docs";
import { requestSite } from "@/lib/request-site";

export const metadata: Metadata = {
  title: "技术方案",
  description: "架构设计、系统改造和技术选型的方案记录。",
};

export const instant = false;

export default async function SolutionsPage() {
  const { solutions: docs } = await getNavigation(await requestSite());

  return (
    <PageContainer>
      <header className="mb-8">
        <h1 className="text-[30px] font-semibold leading-[1.32] tracking-[-0.02em] text-balance text-heading">
          技术方案
        </h1>
        <p className="mt-3 max-w-[640px] text-[15.5px] leading-[1.7] text-muted">
          每个方案记录背景、目标、设计、取舍和上线计划。重点不是结论，而是为什么这样选。
        </p>
      </header>
      <DocList docs={docs} empty="还没有发布技术方案。" />
    </PageContainer>
  );
}
