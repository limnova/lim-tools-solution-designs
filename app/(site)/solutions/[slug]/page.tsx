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
  const doc = await getDocument(await requestSite(), "solution", slug);
  if (!doc) notFound();
  return {
    title: doc.title,
    description: doc.summary,
    alternates: { canonical: `/solutions/${slug}` },
  };
}

export default async function SolutionDetailPage({ params }: Props) {
  // Resolve the document before any shell is sent so missing docs return a
  // real 404 status instead of a streamed not-found page.
  await io();
  const { slug } = await params;
  const site = await requestSite();
  const [doc, { prev, next }] = await Promise.all([
    getDocument(site, "solution", slug),
    getAdjacentDocuments(site, "solution", slug),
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
