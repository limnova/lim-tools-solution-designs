"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import type { DocType } from "@/lib/navigation";

type SearchHit = {
  slug: string;
  type: DocType;
  title: string;
  summary: string;
};

type Results = {
  query: string;
  hits: SearchHit[];
};

const emptyResults: Results = { query: "", hits: [] };

function hrefFor(hit: SearchHit) {
  return `/${hit.type === "solution" ? "solutions" : "articles"}/${hit.slug}`;
}

export function SearchDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Results>(emptyResults);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const trimmed = query.trim();
  const hits = results.query === trimmed ? results.hits : [];
  const searching = loading && trimmed.length > 0;
  const activeIndex = hits.length > 0 ? Math.min(active, hits.length - 1) : 0;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (trimmed.length === 0) return;

    const timer = window.setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);

      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error("search failed");
        const data = (await response.json()) as { hits?: SearchHit[] };
        setResults({ query: trimmed, hits: data.hits ?? [] });
        setActive(0);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setResults({ query: trimmed, hits: [] });
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 180);

    return () => window.clearTimeout(timer);
  }, [trimmed]);

  function resetAndClose() {
    setOpen(false);
    setQuery("");
    setResults(emptyResults);
    setActive(0);
    setLoading(false);
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setQuery("");
      setResults(emptyResults);
      setActive(0);
      setLoading(false);
    }
  }

  function go(hit: SearchHit) {
    resetAndClose();
    router.push(hrefFor(hit));
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (hits.length ? (index + 1) % hits.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) =>
        hits.length ? (index - 1 + hits.length) % hits.length : 0,
      );
    } else if (event.key === "Enter" && hits[activeIndex]) {
      event.preventDefault();
      go(hits[activeIndex]);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger
        aria-label="搜索文档"
        className="hidden h-8 items-center gap-2 rounded-md border border-border bg-panel px-2.5 text-[13px] text-muted transition-colors hover:border-muted/40 hover:text-fg sm:flex"
      >
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-3.5">
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        搜索
        <kbd className="ml-3 rounded border border-border bg-bg px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted">
          ⌘K
        </kbd>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]" />
        <Dialog.Popup className="fixed left-1/2 top-[12vh] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-bg shadow-2xl">
          <Dialog.Title className="sr-only">搜索</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4 shrink-0 text-muted">
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder="搜索方案、文章或关键词…"
              aria-label="搜索关键词"
              role="combobox"
              aria-expanded={hits.length > 0}
              aria-controls="search-results"
              aria-activedescendant={hits[activeIndex] ? `search-hit-${activeIndex}` : undefined}
              className="h-12 w-full bg-transparent text-[15px] text-fg outline-none placeholder:text-muted"
            />
            <Dialog.Close
              aria-label="关闭搜索"
              className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted hover:text-fg"
            >
              Esc
            </Dialog.Close>
          </div>

          <div id="search-results" role="listbox" className="max-h-[60vh] overflow-y-auto p-2 scroll-thin">
            {!trimmed && (
              <p className="px-3 py-6 text-center text-sm text-muted">
                输入关键词开始搜索
              </p>
            )}
            {searching && hits.length === 0 && (
              <p className="px-3 py-6 text-center text-sm text-muted">搜索中…</p>
            )}
            {!searching && trimmed && hits.length === 0 && (
              <p className="px-3 py-6 text-center text-sm text-muted">
                没有找到匹配的内容
              </p>
            )}
            {hits.map((hit, index) => (
              <button
                key={`${hit.type}-${hit.slug}`}
                id={`search-hit-${index}`}
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                onMouseEnter={() => setActive(index)}
                onClick={() => go(hit)}
                className={[
                  "block w-full rounded-md px-3 py-2.5 text-left transition-colors",
                  index === activeIndex ? "bg-subtle" : "hover:bg-subtle/60",
                ].join(" ")}
              >
                <span className="flex items-center gap-2">
                  <span className="rounded border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">
                    {hit.type === "solution" ? "方案" : "文章"}
                  </span>
                  <span className="truncate text-sm font-medium text-fg">
                    {hit.title}
                  </span>
                </span>
                {hit.summary && (
                  <span className="mt-1 line-clamp-1 block text-xs text-muted">
                    {hit.summary}
                  </span>
                )}
              </button>
            ))}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
