import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { DocDetail } from "@/components/site/doc-detail";
import { getAdjacentDocuments, getDocument } from "@/lib/docs";
import { extractHeadings } from "@/lib/markdown";

type Props = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = await getDocument("article", slug);
  if (!doc) notFound();
  return { title: doc.title, description: doc.summary };
}

export default async function ArticleDetailPage({ params }: Props) {
  await io();
  const { slug } = await params;
  const doc = await getDocument("article", slug);
  if (!doc) notFound();

  const [{ prev, next }] = await Promise.all([
    getAdjacentDocuments("article", slug),
  ]);

  return (
    <DocDetail
      doc={doc}
      headings={extractHeadings(doc.content)}
      prev={prev}
      next={next}
    />
  );
}
