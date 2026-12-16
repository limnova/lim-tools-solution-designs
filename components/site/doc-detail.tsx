import Link from "next/link";
import { Markdown } from "@/components/markdown";
import { extractHeadings, formatDate, readingTime } from "@/lib/markdown";
import type { MockDocument, MockSection } from "@/mocks/documents";
import { DocLayout } from "./doc-layout";

export function DocDetail({
  section,
  doc,
  content,
}: {
  section: MockSection;
  doc: MockDocument;
  content: string;
}) {
  const index = section.docs.findIndex((entry) => entry.href === doc.href);
  const prev = section.docs[index - 1];
  const next = section.docs[index + 1];

  return (
    <DocLayout headings={extractHeadings(content)}>
      <header className="mb-7 wrap-anywhere border-b border-border pb-6">
        <h1 className="text-[27px] sm:text-[31px] font-semibold leading-[1.32] tracking-[-0.02em] text-balance text-heading">
          {doc.title}
        </h1>
        <p className="mt-3 text-base leading-7 text-muted">{doc.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[13px] leading-5 text-muted">
          <Link
            href={section.href}
            className="text-fg transition-colors hover:underline underline-offset-[3px] decoration-1 decoration-muted-strong"
          >
            {section.title}
          </Link>
          <span aria-hidden="true" className="text-control-3">/</span>
          <span>#{doc.tag}</span>
          <span aria-hidden="true" className="text-control-3">·</span>
          <time dateTime={doc.date} className="tabular-nums">
            {formatDate(doc.date)}
          </time>
          <span aria-hidden="true" className="text-control-3">·</span>
          <span>约 {readingTime(content)} 分钟</span>
        </div>
      </header>

      <Markdown content={content} />

      {(prev || next) && (
        <nav
          aria-label="上一篇与下一篇"
          className="mt-16 grid gap-3 wrap-anywhere border-t border-border pt-6 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={prev.href}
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
              href={next.href}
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
