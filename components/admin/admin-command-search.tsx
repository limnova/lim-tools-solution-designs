"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import type { AdminQuickDoc } from "@/lib/admin/types";
import { siteNames } from "@/lib/sites";

type QuickAction = {
  id: string;
  label: string;
  description: string;
  href: string;
  tag: string;
};

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: "new-solution",
    label: "新建技术方案",
    description: "创建一篇包含项目、版本与阶段信息的技术方案",
    href: "/admin/documents/new?type=solution",
    tag: "快捷创建",
  },
  {
    id: "new-article",
    label: "写新文章",
    description: "创建一篇新的技术文章或实践总结",
    href: "/admin/documents/new?type=article",
    tag: "快捷创建",
  },
  {
    id: "docs-all",
    label: "全部文档列表",
    description: "筛选、批量发布或管理所有文档",
    href: "/admin/documents",
    tag: "导航",
  },
  {
    id: "tags-manage",
    label: "标签管理",
    description: "维护标签体系、重命名或清理标签",
    href: "/admin/tags",
    tag: "导航",
  },
];

export function AdminCommandSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const trimmed = query.trim().toLowerCase();

  const [result, setResult] = useState<{
    query: string;
    docs: AdminQuickDoc[];
    failed?: boolean;
  }>();
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        try {
          const response = await fetch(
            "/api/admin/search?q=" + encodeURIComponent(trimmed),
            { signal: controller.signal },
          );
          if (!response.ok) throw new Error();
          const docs = await response.json();
          if (!controller.signal.aborted) setResult({ query: trimmed, docs });
        } catch {
          if (!controller.signal.aborted)
            setResult({ query: trimmed, docs: [], failed: true });
        }
      },
      trimmed ? 180 : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, trimmed]);

  const items = useMemo(() => {
    const matchedDocs = (result?.query === trimmed ? result.docs : []).map(
      (doc) => ({
        id: `doc-${doc.id}`,
        label: doc.title,
        description: `${siteNames[doc.site]} · /${doc.type === "solution" ? "solutions" : "articles"}/${doc.slug}`,
        href: `/admin/documents/${doc.id}`,
        tag: doc.status === "published" ? "已发布" : "草稿",
        isDraft: doc.status === "draft",
        kind: doc.type === "solution" ? "方案" : "文章",
      }),
    );

    const matchedActions = QUICK_ACTIONS.filter((action) => {
      if (!trimmed) return true;
      return (
        action.label.toLowerCase().includes(trimmed) ||
        action.description.toLowerCase().includes(trimmed)
      );
    }).map((action) => ({
      ...action,
      isDraft: false,
      kind: action.tag,
    }));

    return [...matchedDocs, ...matchedActions];
  }, [result, trimmed]);

  const activeIndex = items.length > 0 ? Math.min(active, items.length - 1) : 0;

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setResult(undefined);
      setQuery("");
      setActive(0);
    }
  }

  function navigate(href: string) {
    handleOpenChange(false);
    router.push(href);
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (items.length ? (index + 1) % items.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) =>
        items.length ? (index - 1 + items.length) % items.length : 0,
      );
    } else if (event.key === "Enter" && items[activeIndex]) {
      event.preventDefault();
      navigate(items[activeIndex].href);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger
        aria-label="快速跳转"
        className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[8px] border border-border bg-surface-2 px-2.5 text-[12.5px] text-muted transition-colors hover:border-control-3 hover:bg-control-1 hover:text-fg"
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          className="size-3.5 shrink-0"
        >
          <circle
            cx="9"
            cy="9"
            r="5.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="m13.5 13.5 3 3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <span className="hidden sm:inline">快速跳转</span>
        <kbd className="hidden rounded border border-border bg-bg px-1 py-0.5 font-mono text-[10px] leading-none text-muted md:inline">
          Ctrl K
        </kbd>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px]" />
        <Dialog.Popup className="fixed left-1/2 top-[12vh] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-[12px] border border-border bg-bg shadow-2xl">
          <Dialog.Title className="sr-only">后台快速跳转</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <svg
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="size-4 shrink-0 text-muted"
            >
              <circle
                cx="9"
                cy="9"
                r="5.5"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="m13.5 13.5 3 3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onInputKeyDown}
              placeholder="搜索文档标题、Slug 或快捷操作…"
              aria-label="搜索后台内容"
              autoFocus
              className="h-12 w-full bg-transparent text-[14.5px] text-fg outline-none placeholder:text-muted"
            />
            <Dialog.Close
              aria-label="关闭搜索"
              className="cursor-pointer rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted hover:text-fg"
            >
              Esc
            </Dialog.Close>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-2 scroll-thin">
            {items.length === 0 ? (
              <p className="px-3 py-8 text-center text-[13px] text-muted">
                {result?.query !== trimmed
                  ? "正在搜索…"
                  : result.failed
                    ? "搜索失败，请稍后重试"
                    : "未找到匹配的文档或操作"}
              </p>
            ) : (
              items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => navigate(item.href)}
                  className={[
                    "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors",
                    index === activeIndex
                      ? "bg-surface-2"
                      : "hover:bg-surface-2/60",
                  ].join(" ")}
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="shrink-0 rounded-[4px] border border-control-2 bg-bg px-1.5 py-[1px] text-[11px] text-muted">
                        {item.kind}
                      </span>
                      <span className="truncate text-[13.5px] font-medium text-heading">
                        {item.label}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[11.5px] text-muted">
                      {item.description}
                    </span>
                  </span>
                  <span
                    className={[
                      "shrink-0 rounded-full px-2 py-0.5 text-[11px]",
                      item.isDraft
                        ? "bg-amber-500/10 text-amber-700"
                        : item.id.startsWith("doc-")
                          ? "bg-emerald-500/10 text-emerald-700"
                          : "bg-control-1 text-muted",
                    ].join(" ")}
                  >
                    {item.tag}
                  </span>
                </button>
              ))
            )}
          </div>

          <div className="flex items-center justify-between border-t border-border bg-surface-2 px-4 py-2 text-[11px] text-muted">
            <span>↑↓ 选择 · Enter 跳转</span>
            <span>支持按标题与路径检索全部草稿及已发布文档</span>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
