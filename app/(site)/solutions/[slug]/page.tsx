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
  const doc = await getDocument("solution", slug);
  if (!doc) notFound();
  return { title: doc.title, description: doc.summary };
}

export default async function SolutionDetailPage({ params }: Props) {
  // Resolve the document before any shell is sent so missing docs return a
  // real 404 status instead of a streamed not-found page.
  await io();
  const { slug } = await params;
  const doc = await getDocument("solution", slug);
  if (!doc) notFound();

  const [{ prev, next }] = await Promise.all([
    getAdjacentDocuments("solution", slug),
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
