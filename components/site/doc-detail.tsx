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
      ? [doc.meta.version, doc.meta.phase].filter(
          (value): value is string => Boolean(value),
        )
      : [];

  return (
    <DocLayout headings={headings}>
      <header className="mb-7 wrap-anywhere border-b border-border pb-6">
        <h1 className="text-[27px] sm:text-[31px] font-semibold leading-[1.32] tracking-[-0.02em] text-balance text-heading">
          {doc.title}
        </h1>

        {doc.summary && (
          <p className="mt-3 text-base leading-7 text-muted">
            {doc.summary}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[13px] leading-5 text-muted">
          <Link
            href={typeHref[doc.type]}
            className="text-fg transition-colors hover:underline underline-offset-[3px] decoration-1 decoration-muted-strong"
          >
            {typeLabel[doc.type]}
          </Link>

          {doc.tags.map((tag) => (
            <span key={tag.slug} className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="text-control-3">
                /
              </span>
              <Link
                href={`/tags/${tag.slug}`}
                className="transition-colors hover:text-fg hover:underline underline-offset-[3px] decoration-1 decoration-muted-strong"
              >
                #{tag.name}
              </Link>
            </span>
          ))}

          {doc.meta.project && (
            <Link href={"/projects?name=" + encodeURIComponent(doc.meta.project)}
              className="text-accent hover:underline">{doc.meta.project}</Link>
          )}
          {solutionFacts.map((fact, index) => (
            <span key={`${fact}-${index}`} className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="text-control-3">
                ·
              </span>
              <span>{fact}</span>
            </span>
          ))}

          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="text-control-3">
              ·
            </span>
            <time
              dateTime={doc.publishedAt ?? doc.updatedAt}
              className="tabular-nums"
            >
              {formatDate(doc.publishedAt ?? doc.updatedAt)}
            </time>
          </span>

          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="text-control-3">
              ·
            </span>
            <span>约 {minutes} 分钟</span>
          </span>
        </div>
        {doc.solution && (
          <p className="mt-3 text-sm text-muted">
            关联方案 · <Link className="text-accent hover:underline" href={`/solutions/${doc.solution.slug}`}>{doc.solution.title}</Link>
          </p>
        )}
      </header>

      <Markdown content={doc.content} />

      {(prev || next) && (
        <nav
          aria-label="上一篇与下一篇"
          className="mt-16 grid gap-3 wrap-anywhere border-t border-border pt-6 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={hrefFor(prev)}
              className="group rounded-[12px] border border-border bg-bg p-4 transition-colors hover:border-control-3 hover:bg-surface-2"
            >
              <span className="text-[12px] text-muted">← 上一篇</span>
              <span className="mt-1 block text-[14px] font-medium text-heading">
                {prev.title}
              </span>
            </Link>
          ) : (
            <span aria-hidden="true" className="hidden sm:block" />
          )}
          {next && (
            <Link
              href={hrefFor(next)}
              className="group rounded-[12px] border border-border bg-bg p-4 text-right transition-colors hover:border-control-3 hover:bg-surface-2"
            >
              <span className="text-[12px] text-muted">下一篇 →</span>
              <span className="mt-1 block text-[14px] font-medium text-heading">
                {next.title}
              </span>
            </Link>
          )}
        </nav>
      )}
    </DocLayout>
  );
}
