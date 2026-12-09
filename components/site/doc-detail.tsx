import Link from "next/link";
import { io } from "next/cache";
import { Markdown } from "@/components/markdown";
import type { DocumentRecord } from "@/lib/docs";
import { formatDate, readingTime } from "@/lib/markdown";
import type { NavDocument } from "@/lib/navigation";
import { DocLayout } from "./doc-layout";
import type { TocHeading } from "./toc";

const typeLabel = {
  solution: "技术方案",
  article: "文章",
} as const;

const typeHref = {
  solution: "/solutions",
  article: "/articles",
} as const;

function hrefFor(doc: NavDocument) {
  return `/${doc.type === "solution" ? "solutions" : "articles"}/${doc.slug}`;
}

export async function DocDetail({
  doc,
  headings,
  prev,
  next,
}: {
  doc: DocumentRecord;
  headings: TocHeading[];
  prev?: NavDocument;
  next?: NavDocument;
}) {
  // Shiki's highlighter reads the current time; render the article on request.
  await io();
  const minutes = readingTime(doc.content);

  const solutionFacts =
    doc.type === "solution"
      ? [doc.meta.project, doc.meta.version, doc.meta.phase].filter(
          (value): value is string => Boolean(value),
        )
      : [];

  return (
    <DocLayout headings={headings}>
      <header className="mb-8">
        <h1 className="text-[34px] font-bold leading-[1.27] tracking-[-0.01em] text-fg">
          {doc.title}
        </h1>

        {doc.summary && (
          <p className="mt-4 max-w-[680px] text-[18px] leading-7 text-muted">
            {doc.summary}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[14px] leading-6 text-muted">
          <Link
            href={typeHref[doc.type]}
            className="transition-colors hover:text-fg"
          >
            {typeLabel[doc.type]}
          </Link>

          {doc.tags.map((tag) => (
            <Link
              key={tag.slug}
              href={`/tags/${tag.slug}`}
              className="transition-colors hover:text-fg"
            >
              #{tag.name}
            </Link>
          ))}

          {solutionFacts.map((fact, index) => (
            <span key={`${fact}-${index}`}>{fact}</span>
          ))}

          <time dateTime={doc.publishedAt ?? doc.updatedAt}>
            {formatDate(doc.publishedAt ?? doc.updatedAt)}
          </time>

          <span>约 {minutes} 分钟</span>
        </div>
      </header>

      <Markdown content={doc.content} />

      <nav
        aria-label="上一篇与下一篇"
        className="mt-16 grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
      >
        {prev ? (
          <Link
            href={hrefFor(prev)}
            className="rounded-lg border border-border p-4 transition-colors hover:bg-subtle/60"
          >
            <span className="text-[12px] text-muted">上一篇</span>
            <span className="mt-1 block text-[14px] font-medium text-fg">
              {prev.title}
            </span>
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}
        {next && (
          <Link
            href={hrefFor(next)}
            className="rounded-lg border border-border p-4 text-right transition-colors hover:bg-subtle/60"
          >
            <span className="text-[12px] text-muted">下一篇</span>
            <span className="mt-1 block text-[14px] font-medium text-fg">
              {next.title}
            </span>
          </Link>
        )}
      </nav>
    </DocLayout>
  );
}
