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
      <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
        {empty}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border border-y border-border">
      {docs.map((doc) => (
        <li key={`${doc.type}-${doc.slug}`}>
          <Link
            href={hrefFor(doc)}
            className="group flex items-center gap-4 px-2 py-4 transition-colors hover:bg-subtle/60"
          >
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                {doc.tag && (
                  <span className="rounded border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">
                    {doc.tag}
                  </span>
                )}
                <span className="truncate text-[15px] font-medium text-fg">
                  {doc.title}
                </span>
              </span>
              {doc.summary && (
                <span className="mt-1 line-clamp-1 block text-[13px] leading-5 text-muted">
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
    <span className="rounded border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">
      {type === "solution" ? "方案" : "文章"}
    </span>
  );
}
