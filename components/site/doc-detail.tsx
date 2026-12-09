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

  return (
    <DocLayout headings={headings}>
      <header className="border-b border-border pb-8">
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
          <Link href={typeHref[doc.type]} className="transition-colors hover:text-fg">
            {typeLabel[doc.type]}
          </Link>
          {doc.tags.map((tag) => (
            <span key={tag.slug} className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              <Link
                href={`/tags/${tag.slug}`}
                className="transition-colors hover:text-fg"
              >
                {tag.name}
              </Link>
            </span>
          ))}
        </div>

        <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-fg sm:text-4xl">
          {doc.title}
        </h1>

        {doc.summary && (
          <p className="mt-4 max-w-[640px] text-[15.5px] leading-7 text-muted">
            {doc.summary}
          </p>
        )}

        {doc.type === "solution" &&
          (doc.meta.project || doc.meta.version || doc.meta.phase) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {doc.meta.project && (
                <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted">
                  项目 · {doc.meta.project}
                </span>
              )}
              {doc.meta.version && (
                <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted">
                  版本 · {doc.meta.version}
                </span>
              )}
              {doc.meta.phase && (
                <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted">
                  阶段 · {doc.meta.phase}
                </span>
              )}
            </div>
          )}

        <div className="mt-5 flex flex-wrap items-center gap-2.5 text-[12px] text-muted">
          <time dateTime={doc.publishedAt ?? doc.updatedAt}>
            更新于 {formatDate(doc.publishedAt ?? doc.updatedAt)}
          </time>
          <span aria-hidden="true">·</span>
          <span>约 {minutes} 分钟</span>
        </div>
      </header>

      <div className="mt-9">
        <Markdown content={doc.content} />
      </div>

      <nav
        aria-label="上一篇与下一篇"
        className="mt-16 grid gap-3 border-t border-border pt-8 sm:grid-cols-2"
      >
        {prev ? (
          <Link
            href={hrefFor(prev)}
            className="group rounded-lg border border-border p-4 transition-colors hover:bg-subtle/60"
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
              上一篇
            </span>
            <span className="mt-1 block text-sm font-medium text-fg">
              {prev.title}
            </span>
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}
        {next && (
          <Link
            href={hrefFor(next)}
            className="group rounded-lg border border-border p-4 text-right transition-colors hover:bg-subtle/60"
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
              下一篇
            </span>
            <span className="mt-1 block text-sm font-medium text-fg">
              {next.title}
            </span>
          </Link>
        )}
      </nav>
    </DocLayout>
  );
}
