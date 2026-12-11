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

    let rafId = 0;

    function update() {
      rafId = 0;
      const threshold = 112;
      let current = elements[0]?.id ?? "";

      for (const element of elements) {
        if (element.getBoundingClientRect().top <= threshold) {
          current = element.id;
        } else {
          break;
        }
      }

      setActiveId(current);
    }

    function onScroll() {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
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
              "block rounded-[6px] py-[3px] text-[13.5px] leading-[22px] transition-colors",
              heading.level === 3 ? "pl-3" : "pl-0",
              activeId === heading.id
                ? "font-medium text-heading"
                : "text-muted hover:text-heading hover:underline underline-offset-[2px] decoration-1 decoration-muted-strong",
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
    <nav
      aria-label="本页目录"
      className="sticky top-16 max-h-[calc(100dvh-5rem)] overflow-y-auto pb-8 scroll-thin"
    >
      <a
        href="#top"
        className="block py-[3px] text-[13.5px] leading-[22px] text-muted transition-colors hover:text-heading hover:underline underline-offset-[2px] decoration-1 decoration-muted-strong"
      >
        回到顶部
      </a>
      <div className="mt-0.5">
        <TocLinks headings={headings} activeId={activeId} />
      </div>
    </nav>
  );
}

export function MobileToc({ headings }: { headings: TocHeading[] }) {
  if (headings.length === 0) return null;

  return (
    <details className="mb-8 rounded-[12px] border border-border bg-surface-2 px-4 py-3 lg:hidden">
      <summary className="cursor-pointer text-[14px] font-medium text-fg">
        本页目录
      </summary>
      <div className="mt-2">
        <TocLinks headings={headings} activeId="" />
      </div>
    </details>
  );
}
