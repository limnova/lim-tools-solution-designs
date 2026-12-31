"use client";

import { Search } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { sections, type MockDocument } from "@/mocks/documents";

const entries = sections.flatMap((section) =>
  section.docs.map((doc) => ({ ...doc, section: section.title })),
);

function isComposingKey(event: React.KeyboardEvent<HTMLInputElement>): boolean {
  return event.nativeEvent.isComposing || event.key === "Process";
}

export function SearchDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const trimmed = query.trim().toLowerCase();
  const hits = trimmed
    ? entries.filter(({ title, summary, tag }) =>
        [title, summary, tag].some((text) => text.toLowerCase().includes(trimmed)),
      )
    : [];
  const activeIndex = hits.length > 0 ? Math.min(active, hits.length - 1) : 0;

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setQuery("");
      setActive(0);
    }
  }

  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      handleOpenChange(!open);
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  function navigateToHit(hit: MockDocument) {
    handleOpenChange(false);
    router.push(hit.href);
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (isComposingKey(event)) return;
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && hits.length) {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const index = (activeIndex + delta + hits.length) % hits.length;
      setActive(index);
      document
        .getElementById(`search-hit-${index}`)
        ?.scrollIntoView({ block: "nearest" });
      return;
    }
    if (event.key === "Enter" && hits[activeIndex]) {
      event.preventDefault();
      navigateToHit(hits[activeIndex]);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger
        aria-label="搜索文档"
        className="inline-flex size-8 cursor-pointer items-center justify-center gap-1.5 rounded-md text-[13.5px] text-heading transition-colors hover:bg-control-1 lg:-ml-2 lg:h-7 lg:w-auto lg:px-2"
      >
        <Search aria-hidden="true" className="size-4 lg:size-3.5" />
        <span className="hidden lg:inline">搜索</span>
        <kbd className="hidden rounded border border-border px-1.5 py-px text-[11px] text-muted lg:inline">
          Ctrl K
        </kbd>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px]" />
        <Dialog.Popup
          initialFocus={input}
          className="fixed left-1/2 top-[12vh] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-[12px] border border-border bg-bg shadow-2xl"
        >
          <Dialog.Title className="sr-only">搜索</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted" />
            <input
              ref={input}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onInputKeyDown}
              placeholder="搜索方案、文章或关键词…"
              aria-label="搜索关键词"
              role="combobox"
              aria-expanded={hits.length > 0}
              aria-controls="search-results"
              aria-activedescendant={
                hits[activeIndex] ? `search-hit-${activeIndex}` : undefined
              }
              className="h-12 w-full bg-transparent text-[15px] text-fg outline-none placeholder:text-muted"
            />
            <Dialog.Close
              aria-label="关闭搜索"
              className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted hover:text-fg"
            >
              Esc
            </Dialog.Close>
          </div>

          <div
            id="search-results"
            role="listbox"
            className="max-h-[60vh] overflow-y-auto p-2 scroll-thin"
          >
            {!trimmed && (
              <p className="px-3 py-6 text-center text-sm text-muted">
                输入关键词开始搜索
              </p>
            )}
            {trimmed && hits.length === 0 && (
              <p className="px-3 py-6 text-center text-sm text-muted">
                没有找到匹配的内容
              </p>
            )}
            {hits.map((hit, index) => (
              <button
                key={hit.href}
                id={`search-hit-${index}`}
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                onMouseMove={() => setActive(index)}
                onClick={() => navigateToHit(hit)}
                className={[
                  "block w-full rounded-md px-3 py-2.5 text-left transition-colors",
                  index === activeIndex ? "bg-subtle" : "hover:bg-subtle/60",
                ].join(" ")}
              >
                <span className="flex items-center gap-2">
                  <span className="rounded border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">
                    {hit.section}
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
