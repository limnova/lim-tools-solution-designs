import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { DocList } from "@/components/site/doc-list";
import { PageContainer } from "@/components/site/doc-layout";
import { getTagPage } from "@/lib/docs";

type Props = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getTagPage(slug);
  if (!page) notFound();
  return {
    title: `标签：${page.tag.name}`,
    description: `带有「${page.tag.name}」标签的技术方案和文章。`,
  };
}

export default async function TagDetailPage({ params }: Props) {
  await io();
  const { slug } = await params;
  const page = await getTagPage(slug);
  if (!page) notFound();

  return (
    <PageContainer>
      <header className="border-b border-border pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
          Tag
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-fg">
          {page.tag.name}
        </h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">
          共 {page.documents.length} 篇内容。
        </p>
      </header>
      <div className="mt-8">
        <DocList docs={page.documents} empty="这个标签下还没有已发布的内容。" />
      </div>
    </PageContainer>
  );
}
