import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { DocDetail } from "@/components/site/doc-detail";
import { getAdjacentDocuments, getDocument } from "@/lib/docs";
import { requestSite } from "@/lib/request-site";
import { extractHeadings } from "@/lib/markdown";

type Props = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = await getDocument(await requestSite(), "article", slug);
  if (!doc) notFound();
  return {
    title: doc.title,
    description: doc.summary,
    alternates: { canonical: `/articles/${slug}` },
  };
}

export default async function ArticleDetailPage({ params }: Props) {
  await io();
  const { slug } = await params;
  const site = await requestSite();
  const [doc, { prev, next }] = await Promise.all([
    getDocument(site, "article", slug),
    getAdjacentDocuments(site, "article", slug),
  ]);
  if (!doc) notFound();

  return (
    <DocDetail
      doc={doc}
      headings={extractHeadings(doc.content)}
      prev={prev}
      next={next}
    />
  );
}
