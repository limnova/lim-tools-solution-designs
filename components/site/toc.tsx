"use client";

import { List } from "lucide-react";
import { useEffect, useState } from "react";
import type { TocHeading } from "@/lib/markdown";

export type { TocHeading };

const ACTIVE_TOP_THRESHOLD_PX = 112;
const TARGET_MIN_TOP_PX = 64;
const PAGE_BOTTOM_TOLERANCE_PX = 2;

function findActiveHeadingId(elements: HTMLElement[]): string {
  let current = elements[0]?.id ?? "";

  for (const element of elements) {
    if (element.getBoundingClientRect().top <= ACTIVE_TOP_THRESHOLD_PX) {
      current = element.id;
    } else {
      break;
    }
  }

  const remaining =
    document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
  if (window.scrollY > 0 && remaining <= PAGE_BOTTOM_TOLERANCE_PX) {
    // Several final sections may share the same scroll position.
    const target = elements.find(
      (element) =>
        element.matches(":target") &&
        element.getBoundingClientRect().top >= TARGET_MIN_TOP_PX,
    );
    return target?.id ?? elements[elements.length - 1].id;
  }

  return current;
}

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
      setActiveId(findActiveHeadingId(elements));
    }

    function scheduleUpdate() {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("hashchange", scheduleUpdate);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", scheduleUpdate);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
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
    <ul className="-ml-3.5 border-l border-border">
      {headings.map((heading) => (
        <li key={heading.id}>
          <a
            href={`#${heading.id}`}
            aria-current={activeId === heading.id ? "location" : undefined}
            className={`-ml-px block border-l-2 border-transparent py-[3px] text-[13.5px] leading-[22px] text-muted hover:text-accent aria-[current=location]:border-accent aria-[current=location]:font-medium aria-[current=location]:text-heading ${heading.level === 3 ? "pl-7" : "pl-3"}`}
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
      className="sticky top-16 max-h-[calc(100dvh-5rem)] -ml-3.5 overflow-y-auto pb-8 pl-3.5 scroll-thin"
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
  if (!headings.length) return null;

  return (
    <nav
      aria-label="本页目录"
      className="mb-7 flex items-center gap-3 rounded-[10px] border border-border bg-surface-2 pl-3 lg:hidden"
    >
      <List aria-hidden="true" size={16} className="shrink-0 text-muted" />
      <div className="flex gap-4 overflow-x-auto pr-6 scroll-thin mask-r-from-[calc(100%-20px)]">
        {headings.map((heading) => (
          <a
            key={heading.id}
            href={`#${heading.id}`}
            className="shrink-0 py-2.5 text-sm text-fg hover:underline focus-visible:-outline-offset-2"
          >
            {heading.text}
          </a>
        ))}
      </div>
    </nav>
  );
}
