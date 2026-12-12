"use client";
import { siteNames, siteOrigins } from "@/lib/sites";

import { DeleteConfirm } from "./delete-confirm";

import Link from "next/link";

import { useMemo, useState, useTransition } from "react";
import {
  createTagAction,
  deleteTagAction,
  updateTagAction,
} from "@/app/(admin)/admin/tags/actions";
import type { AdminTagItem } from "@/lib/admin/types";
import { slugifyTitle } from "@/lib/slug";

const inputClass =
  "h-9 rounded-[8px] border border-border bg-bg px-3 text-[13px] text-fg outline-none transition-colors placeholder:text-muted focus:border-accent";

export function TagsManager({ tags }: { tags: AdminTagItem[] }) {
  const [isPending, startTransition] = useTransition();

  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newSlugTouched, setNewSlugTouched] = useState(false);

  const [query, setQuery] = useState("");
  const [usageFilter, setUsageFilter] = useState<"all" | "used" | "unused">(
    "all",
  );

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");

  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const stats = useMemo(() => {
    const used = tags.filter((tag) => tag.totalCount > 0).length;
    return {
      total: tags.length,
      used,
      unused: tags.length - used,
    };
  }, [tags]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tags.filter((tag) => {
      if (usageFilter === "used" && tag.totalCount === 0) return false;
      if (usageFilter === "unused" && tag.totalCount > 0) return false;
      if (q) {
        return (
          tag.name.toLowerCase().includes(q) ||
          tag.slug.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tags, query, usageFilter]);

  function startEdit(tag: AdminTagItem) {
    setEditingId(tag.id);
    setEditName(tag.name);
    setEditSlug(tag.slug);
    setFeedback(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName("");
    setEditSlug("");
  }

  function saveEdit(id: number) {
    setFeedback(null);
    startTransition(async () => {
      const result = await updateTagAction(id, editName, editSlug);
      if (result.ok) {
        setEditingId(null);
        setFeedback({ kind: "success", text: "标签已更新。" });
      } else {
        setFeedback({ kind: "error", text: result.error ?? "更新失败。" });
      }
    });
  }

  function handleDelete(tag: AdminTagItem) {
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteTagAction(tag.id);
      if (result.ok) {
        setFeedback({ kind: "success", text: `已删除标签「${tag.name}」。` });
      } else {
        setFeedback({ kind: "error", text: result.error ?? "删除失败。" });
      }
    });
  }

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const result = await createTagAction(newName, newSlug);
      if (result.ok) {
        setNewName("");
        setNewSlug("");
        setNewSlugTouched(false);
        setFeedback({ kind: "success", text: "标签已创建。" });
      } else {
        setFeedback({ kind: "error", text: result.error ?? "创建失败。" });
      }
    });
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-heading">
            标签管理
          </h1>
          <p className="mt-1 text-[13.5px] text-muted">
            共 <span className="tabular-nums text-fg">{stats.total}</span>{" "}
            个标签，其中{" "}
            <span className="tabular-nums text-fg">{stats.used}</span>{" "}
            个已关联文档，
            <span className="tabular-nums text-fg">{stats.unused}</span>{" "}
            个未使用。
          </p>
        </div>
      </div>

      {/* Create Tag Card */}
      <section className="rounded-[8px] border border-border bg-bg p-5">
        <h2 className="text-[14.5px] font-semibold text-heading">新建标签</h2>
        <p className="mt-0.5 text-[12.5px] text-muted">
          标签用于聚合技术方案与文章索引；中文名称会自动转为拼音 Slug。
        </p>

        <form
          onSubmit={handleCreate}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
        >
          <input
            name="name"
            value={newName}
            onChange={(event) => {
              const value = event.target.value;
              setNewName(value);
              if (!newSlugTouched) setNewSlug(slugifyTitle(value));
            }}
            required
            maxLength={40}
            placeholder="标签名称，例如：分布式系统"
            aria-label="新标签名称"
            className={inputClass}
          />
          <input
            name="slug"
            value={newSlug}
            onChange={(event) => {
              setNewSlug(event.target.value);
              setNewSlugTouched(true);
            }}
            maxLength={80}
            placeholder="Slug（可留空自动生成）"
            aria-label="新标签 Slug"
            className={`${inputClass} font-mono`}
          />
          <button
            type="submit"
            disabled={isPending}
            className="h-9 cursor-pointer bp-primary rounded-[6px] px-4 text-[13px] font-medium text-bg transition-opacity hover:opacity-88 disabled:opacity-50"
          >
            {isPending ? "处理中…" : "新建标签"}
          </button>
        </form>
      </section>

      {feedback && (
        <div
          role={feedback.kind === "error" ? "alert" : "status"}
          className={[
            "flex items-center justify-between rounded-[10px] border px-4 py-2.5 text-[13px]",
            feedback.kind === "error"
              ? "border-red-500/30 bg-red-500/10 text-red-700"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700",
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

      {/* Filter & Tag List Table */}
      <section className="overflow-hidden rounded-[8px] border border-border bg-bg">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex items-center gap-1 rounded-[8px] border border-border bg-surface-2 p-0.5 text-[12.5px]">
            {[
              { key: "all" as const, label: `全部 (${stats.total})` },
              { key: "used" as const, label: `已使用 (${stats.used})` },
              { key: "unused" as const, label: `未使用 (${stats.unused})` },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setUsageFilter(item.key)}
                className={[
                  "cursor-pointer rounded-[6px] px-2.5 py-1 transition-colors",
                  usageFilter === item.key
                    ? "bg-bg font-medium text-heading shadow-2xs"
                    : "text-muted hover:text-fg",
                ].join(" ")}
              >
                {item.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="筛选标签名称或 Slug…"
            aria-label="筛选标签"
            className={`${inputClass} w-full sm:w-64`}
          />
        </div>

        {filtered.length === 0 ? (
          <p className="px-6 py-12 text-center text-[13.5px] text-muted">
            没有匹配的标签。
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="bp-tags w-full min-w-[680px] border-collapse text-left text-[13.5px]">
              <thead className="border-b border-border bg-surface-2 text-[12px] text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">标签名称</th>
                  <th className="px-4 py-3 font-medium">Slug 路径</th>
                  <th className="px-4 py-3 font-medium">关联文档</th>
                  <th className="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((tag) => {
                  const isEditing = editingId === tag.id;
                  return (
                    <tr
                      key={tag.id}
                      className="transition-colors hover:bg-surface-2/50"
                    >
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <input
                            value={editName}
                            onChange={(event) =>
                              setEditName(event.target.value)
                            }
                            aria-label="编辑标签名称"
                            className={`${inputClass} h-8 w-44`}
                          />
                        ) : (
                          <span className="inline-flex items-center bp-chip px-2.5 py-0.5 text-[12.5px] font-medium text-heading">
                            {tag.name}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 font-mono text-[12px] text-muted">
                        {isEditing ? (
                          <input
                            value={editSlug}
                            onChange={(event) =>
                              setEditSlug(event.target.value)
                            }
                            aria-label="编辑标签 Slug"
                            className={`${inputClass} h-8 w-48 font-mono`}
                          />
                        ) : (
                          <span>/tags/{tag.slug}</span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-[12.5px] tabular-nums text-muted">
                        <span className="font-medium text-heading">
                          {tag.totalCount}
                        </span>{" "}
                        篇
                        {tag.totalCount > 0 && (
                          <span className="ml-2 text-[11.5px]">
                            （已发布 {tag.publishedCount} · 草稿{" "}
                            {tag.draftCount}）
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-2 text-[12.5px]">
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => saveEdit(tag.id)}
                              className="cursor-pointer font-medium text-accent hover:underline disabled:opacity-50"
                            >
                              确定
                            </button>
                            <button
                              type="button"
                              onClick={cancelEdit}
                              className="cursor-pointer text-muted hover:text-heading"
                            >
                              取消
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-3 text-[12.5px]">
                            <Link
                              href={`/admin/documents?tag=${encodeURIComponent(tag.name)}`}
                              className="text-accent transition-colors hover:text-heading"
                            >
                              文档列表
                            </Link>
                            {tag.publishedSites.map((site) => (
                              <Link
                                key={site}
                                href={`${siteOrigins[site]}/tags/${tag.slug}`}
                                className="text-accent transition-colors hover:text-heading"
                              >
                                {siteNames[site]}
                              </Link>
                            ))}
                            <button
                              type="button"
                              onClick={() => startEdit(tag)}
                              className="cursor-pointer font-medium text-accent transition-colors hover:underline"
                            >
                              重命名
                            </button>
                            <DeleteConfirm
                              label="删除"
                              title="删除这个标签？"
                              disabled={isPending}
                              onConfirm={() => handleDelete(tag)}
                            >
                              「{tag.name}」
                              {tag.totalCount > 0
                                ? "关联了 " +
                                  tag.totalCount +
                                  " 篇文档。删除标签会解除关联，文档内容将保留。"
                                : "尚未关联文档，删除后无法恢复。"}
                            </DeleteConfirm>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
