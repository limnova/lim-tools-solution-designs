import Link from "next/link";
import type { MockSection } from "@/mocks/documents";
import { PageContainer } from "./doc-layout";

export function DocList({ section }: { section: MockSection }) {
  return (
    <PageContainer>
      <header className="mb-8">
        <h1 className="text-[30px] font-semibold leading-[1.32] tracking-[-0.02em] text-balance text-heading">
          {section.title}
        </h1>
        <p className="mt-3 max-w-[640px] text-[15.5px] leading-[1.7] text-muted">
          {section.description}
        </p>
      </header>
      <ul className="overflow-hidden rounded-[12px] border border-border bg-bg">
        {section.docs.map((doc) => (
          <li key={doc.href} className="border-b border-border last:border-b-0">
            <Link
              href={doc.href}
              className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-surface-2 focus-visible:-outline-offset-2"
            >
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="max-w-[40%] shrink-0 truncate rounded-[4px] border border-control-2 bg-surface-2 px-1.5 py-[1px] text-[12px] leading-5 text-muted">
                    {doc.tag}
                  </span>
                  <span className="line-clamp-2 wrap-anywhere text-[15px] font-medium text-heading">
                    {doc.title}
                  </span>
                </span>
                <span className="mt-1 line-clamp-2 wrap-anywhere text-[14px] leading-6 text-muted">
                  {doc.summary}
                </span>
              </span>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-fg"
              >
                <path
                  d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </PageContainer>
  );
}
