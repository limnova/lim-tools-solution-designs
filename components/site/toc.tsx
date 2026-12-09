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
      { rootMargin: "-24px 0px -70% 0px", threshold: [0, 1] },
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
    <ul className="flex flex-col">
      {headings.map((heading) => (
        <li key={heading.id}>
          <a
            href={`#${heading.id}`}
            className={[
              "block rounded-md py-[3px] text-[14px] leading-6 transition-colors",
              heading.level === 3 ? "pl-6" : "pl-2",
              activeId === heading.id
                ? "font-medium text-fg"
                : "text-muted hover:text-fg",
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
    <nav aria-label="本页目录" className="sticky top-6">
      <a
        href="#top"
        className="block rounded-md px-2 py-[3px] text-[14px] leading-6 text-muted transition-colors hover:text-fg"
      >
        回到顶部
      </a>
      <div className="mt-1">
        <TocLinks headings={headings} activeId={activeId} />
      </div>
    </nav>
  );
}

export function MobileToc({ headings }: { headings: TocHeading[] }) {
  if (headings.length === 0) return null;

  return (
    <details className="mb-8 rounded-lg border border-border bg-panel px-4 py-3 lg:hidden">
      <summary className="cursor-pointer text-[14px] text-fg">本页目录</summary>
      <div className="mt-2">
        <TocLinks headings={headings} activeId="" />
      </div>
    </details>
  );
}
