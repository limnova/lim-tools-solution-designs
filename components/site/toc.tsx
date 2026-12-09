"use client";

import { useEffect, useState } from "react";
import type { TocHeading } from "@/lib/markdown";

export type { TocHeading };

function useActiveHeading(headings: TocHeading[]) {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-88px 0px -68% 0px", threshold: [0, 1] },
    );

    for (const element of elements) observer.observe(element);
    return () => observer.disconnect();
  }, [headings]);

  return activeId;
}

function TocLinks({
  headings,
  activeId,
}: {
  headings: TocHeading[];
  activeId: string;
}) {
  return (
    <ul className="flex flex-col gap-0.5">
      {headings.map((heading) => (
        <li key={heading.id}>
          <a
            href={`#${heading.id}`}
            className={[
              "block border-l py-1 text-[12.5px] leading-5 transition-colors",
              heading.level === 3 ? "pl-6" : "pl-3",
              activeId === heading.id
                ? "border-accent font-medium text-fg"
                : "border-border text-muted hover:border-muted/60 hover:text-fg",
            ].join(" ")}
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Toc({ headings }: { headings: TocHeading[] }) {
  const activeId = useActiveHeading(headings);

  if (headings.length === 0) return null;

  return (
    <nav aria-label="本页目录" className="sticky top-20">
      <p className="mb-3 pl-3 text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
        本页目录
      </p>
      <TocLinks headings={headings} activeId={activeId} />
    </nav>
  );
}

export function MobileToc({ headings }: { headings: TocHeading[] }) {
  if (headings.length === 0) return null;

  return (
    <details className="mb-8 rounded-lg border border-border bg-panel px-4 py-3 xl:hidden">
      <summary className="cursor-pointer text-[13px] font-medium text-fg">
        本页目录
      </summary>
      <div className="mt-3">
        <TocLinks headings={headings} activeId="" />
      </div>
    </details>
  );
}
