import Link from "next/link";
import type { DocType, NavDocument } from "@/lib/navigation";

function hrefFor(doc: NavDocument) {
  return `/${doc.type === "solution" ? "solutions" : "articles"}/${doc.slug}`;
}

export function DocList({
  docs,
  empty,
}: {
  docs: NavDocument[];
  empty: string;
}) {
  if (docs.length === 0) {
    return (
      <p className="rounded-[12px] border border-dashed border-border px-4 py-12 text-center text-[14px] text-muted">
        {empty}
      </p>
    );
  }

  return (
    <ul className="overflow-hidden rounded-[12px] border border-border bg-bg">
      {docs.map((doc) => (
        <li key={`${doc.type}-${doc.slug}`} className="border-b border-border last:border-b-0">
          <Link
            href={hrefFor(doc)}
            className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-surface-2 focus-visible:-outline-offset-2"
          >
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                {doc.tag && (
                  <span className="max-w-[40%] shrink-0 truncate rounded-[4px] border border-control-2 bg-surface-2 px-1.5 py-[1px] text-[12px] leading-5 text-muted">
                    {doc.tag}
                  </span>
                )}
                <span className="line-clamp-2 wrap-anywhere text-[15px] font-medium text-heading">
                  {doc.title}
                </span>
              </span>
              {doc.summary && (
                <span className="mt-1 line-clamp-2 wrap-anywhere text-[14px] leading-6 text-muted">
                  {doc.summary}
                </span>
              )}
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
  );
}

export function TypeBadge({ type }: { type: DocType }) {
  return (
    <span className="text-[12px] text-muted">
      {type === "solution" ? "方案" : "文章"}
    </span>
  );
}
