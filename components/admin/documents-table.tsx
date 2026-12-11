"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  batchDeleteDocumentsAction,
  batchUpdateDocumentsStatusAction,
  deleteDocumentInlineAction,
  toggleDocumentStatusAction,
} from "@/app/(admin)/admin/actions";
import type { AdminDocumentSummary } from "@/lib/admin";
import { formatDate } from "@/lib/markdown";

type InitialFilters = {
  type?: string;
  status?: string;
  phase?: string;
  tag?: string;
  q?: string;
};

type SortKey = "updated_desc" | "created_desc" | "title_asc";

const PHASES = ["设计稿", "评审中", "已落地", "已下线"] as const;

const controlClass =
  "h-9 rounded-[8px] border border-border bg-bg px-3 text-[13px] text-fg outline-none transition-colors placeholder:text-muted focus:border-accent";

export function DocumentsTable({
  docs,
  allTags,
  initialFilters,
}: {
  docs: AdminDocumentSummary[];
  allTags: string[];
  initialFilters: InitialFilters;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(initialFilters.q ?? "");
  const [typeFilter, setTypeFilter] = useState(initialFilters.type ?? "all");
  const [statusFilter, setStatusFilter] = useState(
    initialFilters.status ?? "all",
  );
  const [phaseFilter, setPhaseFilter] = useState(initialFilters.phase ?? "all");
  const [tagFilter, setTagFilter] = useState(initialFilters.tag ?? "all");
  const [sortBy, setSortBy] = useState<SortKey>("updated_desc");

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const counts = useMemo(() => {
    let solutions = 0;
    let articles = 0;
    let published = 0;
    let draft = 0;
    for (const doc of docs) {
      if (doc.type === "solution") solutions += 1;
      else articles += 1;
      if (doc.status === "published") published += 1;
      else draft += 1;
    }
    return { total: docs.length, solutions, articles, published, draft };
  }, [docs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = docs.filter((doc) => {
      if (typeFilter !== "all" && doc.type !== typeFilter) return false;
      if (statusFilter !== "all" && doc.status !== statusFilter) return false;
      if (phaseFilter !== "all") {
        if (doc.type !== "solution") return false;
        if ((doc.meta.phase ?? "") !== phaseFilter) return false;
      }
      if (tagFilter !== "all" && !doc.tags.includes(tagFilter)) return false;

      if (q) {
        const haystack = [
          doc.title,
          doc.slug,
          doc.summary,
          doc.meta.project ?? "",
          doc.meta.version ?? "",
          ...doc.tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === "created_desc") {
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else if (sortBy === "title_asc") {
      sorted.sort((a, b) => a.title.localeCompare(b.title, "zh-CN"));
    } else {
      sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }

    return sorted;
  }, [docs, query, typeFilter, statusFilter, phaseFilter, tagFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = filtered.slice(startIndex, startIndex + pageSize);

  const visibleIdSet = useMemo(
    () => new Set(pageRows.map((row) => row.id)),
    [pageRows],
  );
  const activeSelectedIds = useMemo(
    () => selectedIds.filter((id) => docs.some((doc) => doc.id === id)),
    [selectedIds, docs],
  );
  const allPageSelected =
    pageRows.length > 0 &&
    pageRows.every((row) => activeSelectedIds.includes(row.id));

  const hasActiveFilters =
    query.trim() !== "" ||
    typeFilter !== "all" ||
    statusFilter !== "all" ||
    phaseFilter !== "all" ||
    tagFilter !== "all";

  function resetFilters() {
    setQuery("");
    setTypeFilter("all");
    setStatusFilter("all");
    setPhaseFilter("all");
    setTagFilter("all");
    setPage(1);
    router.replace("/admin/documents");
  }

  function applyQuickTab(preset: "all" | "solution" | "article" | "published" | "draft") {
    setPage(1);
    setPhaseFilter("all");
    if (preset === "all") {
      setTypeFilter("all");
      setStatusFilter("all");
    } else if (preset === "solution" || preset === "article") {
      setTypeFilter(preset);
      setStatusFilter("all");
    } else {
      setTypeFilter("all");
      setStatusFilter(preset);
    }
  }

  function toggleSelectAllPage() {
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIdSet.has(id)));
    } else {
      setSelectedIds((prev) => {
        const merged = new Set(prev);
        for (const row of pageRows) merged.add(row.id);
        return Array.from(merged);
      });
    }
  }

  function toggleRow(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleToggleStatus(doc: AdminDocumentSummary) {
    const nextStatus = doc.status === "published" ? "draft" : "published";
    setFeedback(null);
    startTransition(async () => {
      const result = await toggleDocumentStatusAction(doc.id, nextStatus);
      if (result.ok) {
        setFeedback({
          kind: "success",
          text:
            nextStatus === "published"
              ? `已发布「${doc.title}」。`
              : `已将「${doc.title}」转为草稿。`,
        });
        router.refresh();
      } else {
        setFeedback({ kind: "error", text: result.error ?? "操作失败。" });
      }
    });
  }

  function handleDeleteOne(doc: AdminDocumentSummary) {
    if (!window.confirm(`确定删除文档「${doc.title}」？此操作不可撤销。`)) {
      return;
    }
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteDocumentInlineAction(doc.id);
      if (result.ok) {
        setSelectedIds((prev) => prev.filter((id) => id !== doc.id));
        setFeedback({ kind: "success", text: `已删除「${doc.title}」。` });
        router.refresh();
      } else {
        setFeedback({ kind: "error", text: result.error ?? "删除失败。" });
      }
    });
  }

  function handleBatchStatus(nextStatus: "draft" | "published") {
    if (activeSelectedIds.length === 0) return;
    setFeedback(null);
    startTransition(async () => {
      const result = await batchUpdateDocumentsStatusAction(
        activeSelectedIds,
        nextStatus,
      );
      if (result.ok) {
        setSelectedIds([]);
        setFeedback({
          kind: "success",
          text:
            nextStatus === "published"
              ? `已批量发布 ${result.count} 篇文档。`
              : `已将 ${result.count} 篇文档批量转为草稿。`,
        });
        router.refresh();
      } else {
        setFeedback({ kind: "error", text: result.error ?? "批量操作失败。" });
      }
    });
  }

  function handleBatchDelete() {
    if (activeSelectedIds.length === 0) return;
    if (
      !window.confirm(
        `确定删除选中的 ${activeSelectedIds.length} 篇文档？此操作不可撤销。`,
      )
    ) {
      return;
    }
    setFeedback(null);
    startTransition(async () => {
      const result = await batchDeleteDocumentsAction(activeSelectedIds);
      if (result.ok) {
        setSelectedIds([]);
        setFeedback({
          kind: "success",
          text: `已批量删除 ${result.count} 篇文档。`,
        });
        router.refresh();
      } else {
        setFeedback({ kind: "error", text: result.error ?? "批量删除失败。" });
      }
    });
  }

  const pageTitle =
    typeFilter === "solution"
      ? "技术方案"
      : typeFilter === "article"
        ? "技术文章"
        : statusFilter === "draft"
          ? "草稿箱"
          : "全部文档";

  const activeQuickTab =
    typeFilter === "solution" && statusFilter === "all"
      ? "solution"
      : typeFilter === "article" && statusFilter === "all"
        ? "article"
        : typeFilter === "all" && statusFilter === "published"
          ? "published"
          : typeFilter === "all" && statusFilter === "draft"
            ? "draft"
            : typeFilter === "all" && statusFilter === "all"
              ? "all"
              : null;

  return (
    <div className="space-y-5">
      {/* Page Title Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-heading">
            {pageTitle}
          </h1>
          <p className="mt-1 text-[13.5px] text-muted">
            共 <span className="tabular-nums text-fg">{counts.total}</span> 篇文档，当前匹配{" "}
            <span className="tabular-nums text-fg">{filtered.length}</span> 篇。
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href={
              typeFilter === "article"
                ? "/admin/documents/new?type=article"
                : "/admin/documents/new?type=solution"
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-heading px-3.5 text-[13px] font-medium text-bg transition-opacity hover:opacity-88"
          >
            <span>+ 新建文档</span>
          </Link>
        </div>
      </div>

      {/* Quick View Tabs + Query Filter Card */}
      <section className="rounded-[12px] border border-border bg-bg">
        {/* Segmented Quick Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b border-border px-4 pt-3">
          {[
            { key: "all" as const, label: "全部", count: counts.total },
            { key: "solution" as const, label: "技术方案", count: counts.solutions },
            { key: "article" as const, label: "技术文章", count: counts.articles },
            { key: "published" as const, label: "已发布", count: counts.published },
            { key: "draft" as const, label: "草稿箱", count: counts.draft },
          ].map((tab) => {
            const selected = activeQuickTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => applyQuickTab(tab.key)}
                className={[
                  "relative cursor-pointer px-3 pb-2.5 pt-1 text-[13.5px] transition-colors",
                  selected
                    ? "font-medium text-heading"
                    : "text-muted hover:text-fg",
                ].join(" ")}
              >
                <span>{tab.label}</span>
                <span className="ml-1.5 rounded-full bg-surface-2 px-1.5 py-0.5 text-[11px] tabular-nums text-muted">
                  {tab.count}
                </span>
                {selected && (
                  <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-heading" />
                )}
              </button>
            );
          })}
        </div>

        {/* Multi-Dimensional Filter Form */}
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.5fr)_repeat(4,minmax(0,1fr))_auto]">
          <div className="relative">
            <svg
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted"
            >
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="m13.5 13.5 3 3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="搜索标题、Slug、摘要、项目…"
              aria-label="关键词搜索"
              className={`${controlClass} w-full pl-8`}
            />
          </div>

          <select
            aria-label="按类型筛选"
            value={typeFilter}
            onChange={(event) => {
              setTypeFilter(event.target.value);
              if (event.target.value === "article") setPhaseFilter("all");
              setPage(1);
            }}
            className={controlClass}
          >
            <option value="all">全部类型</option>
            <option value="solution">技术方案</option>
            <option value="article">技术文章</option>
          </select>

          <select
            aria-label="按状态筛选"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
            className={controlClass}
          >
            <option value="all">全部状态</option>
            <option value="published">已发布</option>
            <option value="draft">草稿</option>
          </select>

          <select
            aria-label="按方案阶段筛选"
            value={phaseFilter}
            onChange={(event) => {
              setPhaseFilter(event.target.value);
              if (event.target.value !== "all") setTypeFilter("solution");
              setPage(1);
            }}
            className={controlClass}
          >
            <option value="all">全部阶段</option>
            {PHASES.map((phase) => (
              <option key={phase} value={phase}>
                {phase}
              </option>
            ))}
          </select>

          <select
            aria-label="按标签筛选"
            value={tagFilter}
            onChange={(event) => {
              setTagFilter(event.target.value);
              setPage(1);
            }}
            className={controlClass}
          >
            <option value="all">全部标签</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              aria-label="排序方式"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortKey)}
              className={`${controlClass} flex-1 sm:flex-none`}
            >
              <option value="updated_desc">最近更新</option>
              <option value="created_desc">最近创建</option>
              <option value="title_asc">标题排序</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="h-9 shrink-0 cursor-pointer rounded-[8px] border border-border px-3 text-[12.5px] text-muted transition-colors hover:bg-surface-2 hover:text-heading"
              >
                重置
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.kind === "error" ? "alert" : "status"}
          className={[
            "flex items-center justify-between rounded-[10px] border px-4 py-2.5 text-[13px]",
            feedback.kind === "error"
              ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
          ].join(" ")}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer text-[12px] opacity-75 hover:opacity-100"
          >
            关闭
          </button>
        </div>
      )}

      {/* Batch Action Bar */}
      {activeSelectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-control-3 bg-surface-2 px-4 py-2.5">
          <div className="flex items-center gap-3 text-[13px]">
            <span className="font-medium text-heading">
              已选择 <span className="tabular-nums">{activeSelectedIds.length}</span> 项
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="cursor-pointer text-[12.5px] text-muted underline-offset-4 hover:text-heading hover:underline"
            >
              取消选择
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleBatchStatus("published")}
              className="h-8 cursor-pointer rounded-[7px] border border-border bg-bg px-3 text-[12.5px] font-medium text-heading transition-colors hover:bg-control-1 disabled:opacity-50"
            >
              批量发布
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleBatchStatus("draft")}
              className="h-8 cursor-pointer rounded-[7px] border border-border bg-bg px-3 text-[12.5px] text-fg transition-colors hover:bg-control-1 disabled:opacity-50"
            >
              批量转草稿
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={handleBatchDelete}
              className="h-8 cursor-pointer rounded-[7px] border border-red-500/30 bg-red-500/10 px-3 text-[12.5px] font-medium text-red-600 transition-colors hover:bg-red-500/15 disabled:opacity-50 dark:text-red-400"
            >
              批量删除
            </button>
          </div>
        </div>
      )}

      {/* Data Table Card */}
      <section className="overflow-hidden rounded-[12px] border border-border bg-bg">
        {pageRows.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-[14px] text-muted">
              {hasActiveFilters
                ? "没有符合当前筛选条件的文档。"
                : "还没有文档，点击右上角「新建文档」开始写作。"}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 cursor-pointer rounded-[8px] border border-border px-3 py-1.5 text-[12.5px] text-fg transition-colors hover:bg-surface-2"
              >
                清空筛选条件
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse text-left text-[13.5px]">
                <thead className="border-b border-border bg-surface-2 text-[12px] text-muted">
                  <tr>
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label="全选当前页文档"
                        checked={allPageSelected}
                        onChange={toggleSelectAllPage}
                        className="size-3.5 cursor-pointer accent-heading"
                      />
                    </th>
                    <th className="px-3 py-3 font-medium">文档标题 / 路径</th>
                    <th className="px-3 py-3 font-medium">类型</th>
                    <th className="px-3 py-3 font-medium">状态与阶段</th>
                    <th className="px-3 py-3 font-medium">标签</th>
                    <th className="px-3 py-3 font-medium">更新时间</th>
                    <th className="px-4 py-3 text-right font-medium">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pageRows.map((doc) => {
                    const checked = activeSelectedIds.includes(doc.id);
                    const publicPath = `/${doc.type === "solution" ? "solutions" : "articles"}/${doc.slug}`;

                    return (
                      <tr
                        key={doc.id}
                        className={[
                          "transition-colors",
                          checked ? "bg-surface-2/80" : "hover:bg-surface-2/50",
                        ].join(" ")}
                      >
                        <td className="px-4 py-3.5 align-top">
                          <input
                            type="checkbox"
                            aria-label={`选择 ${doc.title}`}
                            checked={checked}
                            onChange={() => toggleRow(doc.id)}
                            className="mt-1 size-3.5 cursor-pointer accent-heading"
                          />
                        </td>

                        <td className="max-w-[340px] px-3 py-3.5 align-top">
                          <Link
                            href={`/admin/documents/${doc.id}`}
                            className="block truncate font-medium text-heading transition-colors hover:text-accent"
                          >
                            {doc.title}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11.5px] text-muted">
                            <span className="truncate font-mono">{publicPath}</span>
                            {doc.meta.project && (
                              <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[11px] text-fg">
                                {doc.meta.project}
                                {doc.meta.version ? ` ${doc.meta.version}` : ""}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-3 py-3.5 align-top">
                          <span className="inline-flex rounded-[5px] border border-control-2 bg-surface-2 px-2 py-0.5 text-[11.5px] text-fg">
                            {doc.type === "solution" ? "技术方案" : "文章"}
                          </span>
                        </td>

                        <td className="px-3 py-3.5 align-top">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={[
                                "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px]",
                                doc.status === "published"
                                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                  : "bg-amber-500/10 text-amber-700 dark:text-amber-400",
                              ].join(" ")}
                            >
                              <span
                                className={[
                                  "size-1.5 rounded-full",
                                  doc.status === "published"
                                    ? "bg-emerald-500"
                                    : "bg-amber-500",
                                ].join(" ")}
                              />
                              {doc.status === "published" ? "已发布" : "草稿"}
                            </span>
                            {doc.type === "solution" && doc.meta.phase && (
                              <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted">
                                {doc.meta.phase}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="max-w-[200px] px-3 py-3.5 align-top">
                          {doc.tags.length === 0 ? (
                            <span className="text-[12px] text-muted">—</span>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {doc.tags.slice(0, 3).map((tag) => (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => {
                                    setTagFilter(tag);
                                    setPage(1);
                                  }}
                                  className="cursor-pointer rounded-full border border-border bg-bg px-2 py-0.5 text-[11.5px] text-fg transition-colors hover:border-control-3 hover:bg-surface-2"
                                >
                                  {tag}
                                </button>
                              ))}
                              {doc.tags.length > 3 && (
                                <span className="px-1 py-0.5 text-[11px] text-muted">
                                  +{doc.tags.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3.5 align-top text-[12.5px] tabular-nums text-muted">
                          {formatDate(doc.updatedAt)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 align-top text-right">
                          <div className="inline-flex items-center gap-3 text-[12.5px]">
                            <Link
                              href={`/admin/documents/${doc.id}`}
                              className="font-medium text-heading transition-colors hover:text-accent"
                            >
                              编辑
                            </Link>
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleToggleStatus(doc)}
                              className="cursor-pointer text-muted transition-colors hover:text-heading disabled:opacity-50"
                            >
                              {doc.status === "published" ? "撤回" : "发布"}
                            </button>
                            {doc.status === "published" && (
                              <Link
                                href={publicPath}
                                className="text-muted transition-colors hover:text-heading"
                              >
                                查看
                              </Link>
                            )}
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleDeleteOne(doc)}
                              className="cursor-pointer text-red-600/85 transition-colors hover:text-red-600 disabled:opacity-50 dark:text-red-400"
                            >
                              删除
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-3 text-[12.5px] text-muted">
              <div>
                共 <span className="tabular-nums text-fg">{filtered.length}</span> 条，显示第{" "}
                <span className="tabular-nums text-fg">{startIndex + 1}</span>–
                <span className="tabular-nums text-fg">
                  {Math.min(startIndex + pageSize, filtered.length)}
                </span>{" "}
                条
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="每页条数"
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setPage(1);
                  }}
                  className="h-8 rounded-[6px] border border-border bg-bg px-2 text-[12px] text-fg outline-none focus:border-accent"
                >
                  <option value={10}>10 条/页</option>
                  <option value={20}>20 条/页</option>
                  <option value={50}>50 条/页</option>
                </select>

                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="h-8 cursor-pointer rounded-[6px] border border-border bg-bg px-2.5 text-fg transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  上一页
                </button>
                <span className="px-1.5 tabular-nums text-fg">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  className="h-8 cursor-pointer rounded-[6px] border border-border bg-bg px-2.5 text-fg transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  下一页
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
