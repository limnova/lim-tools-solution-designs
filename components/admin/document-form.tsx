"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import {
  createDocumentAction,
  deleteDocumentAction,
  updateDocumentAction,
} from "@/app/(admin)/admin/actions";
import type { DocumentFormState } from "@/lib/action-state";
import type { AdminDocument } from "@/lib/admin";
import { formatDate, readingTime } from "@/lib/markdown";
import type { DocType } from "@/lib/navigation";
import { slugifyTitle } from "@/lib/slug";
import { MarkdownPreview } from "./markdown-preview";

const initialState: DocumentFormState = {};

const inputClass =
  "h-9 w-full rounded-[8px] border border-border bg-bg px-3 text-[13.5px] text-fg outline-none transition-colors placeholder:text-muted focus:border-accent";

const labelClass = "mb-1.5 block text-[12px] font-medium text-fg";

type EditorMode = "write" | "split" | "preview";

type ToolbarItem = {
  label: string;
  title: string;
  before: string;
  after?: string;
  placeholder?: string;
  block?: boolean;
};

const TOOLBAR_ITEMS: ToolbarItem[] = [
  { label: "H2", title: "二级标题", before: "## ", placeholder: "章节标题", block: true },
  { label: "H3", title: "三级标题", before: "### ", placeholder: "小节标题", block: true },
  { label: "B", title: "加粗", before: "**", after: "**", placeholder: "加粗文字" },
  { label: "I", title: "斜体", before: "*", after: "*", placeholder: "斜体文字" },
  { label: "</>", title: "行内代码", before: "`", after: "`", placeholder: "code" },
  {
    label: "代码块",
    title: "插入代码块",
    before: "```ts\n",
    after: "\n```",
    placeholder: "// 在这里编写代码",
    block: true,
  },
  { label: "引用", title: "引用块", before: "> ", placeholder: "引用内容", block: true },
  { label: "列表", title: "无序列表", before: "- ", placeholder: "列表项", block: true },
  {
    label: "表格",
    title: "插入表格",
    before: "| 列 1 | 列 2 |\n| --- | --- |\n| 内容 | 内容 |",
    block: true,
  },
  {
    label: "链接",
    title: "插入链接",
    before: "[",
    after: "](https://)",
    placeholder: "链接文字",
  },
];

function parseTagList(raw: string): string[] {
  return raw
    .split(/[,，]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function DocumentForm({
  mode,
  initial,
  defaultType = "solution",
  availableTags = [],
}: {
  mode: "create" | "edit";
  initial?: AdminDocument;
  defaultType?: DocType;
  availableTags?: string[];
}) {
  const action =
    mode === "edit" ? updateDocumentAction : createDocumentAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const formRef = useRef<HTMLFormElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [content, setContent] = useState(initial?.content ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [tagsInput, setTagsInput] = useState(initial?.tagNames.join(", ") ?? "");
  const [type, setType] = useState<DocType>(initial?.type ?? defaultType);
  const [status, setStatus] = useState<"draft" | "published">(
    initial?.status ?? "draft",
  );
  const [editorMode, setEditorMode] = useState<EditorMode>("write");

  const stats = useMemo(() => {
    const trimmed = content.trim();
    const chars = trimmed.replace(/\s+/g, "").length;
    const minutes = trimmed ? readingTime(trimmed) : 0;
    return { chars, minutes };
  }, [content]);

  const activeTags = useMemo(() => parseTagList(tagsInput), [tagsInput]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(slugifyTitle(value));
  }

  function regenerateSlug() {
    setSlug(slugifyTitle(title));
    setSlugTouched(true);
  }

  function toggleTagChip(tagName: string) {
    const current = parseTagList(tagsInput);
    const exists = current.some(
      (item) => item.toLowerCase() === tagName.toLowerCase(),
    );
    const next = exists
      ? current.filter((item) => item.toLowerCase() !== tagName.toLowerCase())
      : [...current, tagName];
    setTagsInput(next.join(", "));
  }

  function insertMarkdown(item: ToolbarItem) {
    const el = textareaRef.current;
    if (!el) {
      const snippet = `${item.before}${item.placeholder ?? ""}${item.after ?? ""}`;
      setContent((prev) => (prev ? `${prev}\n${snippet}` : snippet));
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end);
    const inner = selected || item.placeholder || "";
    const prefix =
      item.block && start > 0 && content[start - 1] !== "\n" ? "\n" : "";
    const insertion = `${prefix}${item.before}${inner}${item.after ?? ""}`;
    const nextContent =
      content.slice(0, start) + insertion + content.slice(end);

    setContent(nextContent);

    const cursorStart = start + prefix.length + item.before.length;
    const cursorEnd = cursorStart + inner.length;
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  }

  function handleTextareaKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (event.key === "Tab") {
      event.preventDefault();
      const el = event.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = `${content.slice(0, start)}  ${content.slice(end)}`;
      setContent(next);
      window.requestAnimationFrame(() => {
        el.setSelectionRange(start + 2, start + 2);
      });
    }
  }

  const publicHref =
    initial && slug
      ? `/${type === "solution" ? "solutions" : "articles"}/${slug}`
      : null;

  return (
    <div className="space-y-6">
      <form ref={formRef} action={formAction} className="space-y-5">
        {initial && <input type="hidden" name="id" value={initial.id} />}
        <input type="hidden" name="content" value={content} />

        {/* Sticky Top Action Bar */}
        <div className="sticky top-[68px] z-20 rounded-[12px] border border-border bg-bg/95 px-5 py-3 shadow-xs backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/admin/documents"
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[7px] border border-border bg-bg px-2.5 text-[12.5px] text-muted transition-colors hover:border-control-3 hover:text-heading"
              >
                ← 文档列表
              </Link>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-[17px] font-semibold tracking-[-0.015em] text-heading">
                    {mode === "create" ? "新建文档" : "编辑文档"}
                  </h1>
                  <span
                    className={[
                      "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px]",
                      status === "published"
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "bg-amber-500/10 text-amber-700 dark:text-amber-400",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "size-1.5 rounded-full",
                        status === "published" ? "bg-emerald-500" : "bg-amber-500",
                      ].join(" ")}
                    />
                    {status === "published" ? "已发布" : "草稿"}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] tabular-nums text-muted">
                  {stats.chars} 字
                  {stats.minutes > 0 ? ` · 约 ${stats.minutes} 分钟阅读` : ""}
                  {initial ? ` · 更新于 ${formatDate(initial.updatedAt)}` : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {state.saved && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[12px] font-medium text-emerald-700 dark:text-emerald-400">
                  已保存
                </span>
              )}

              {publicHref && status === "published" && (
                <Link
                  href={publicHref}
                  className="inline-flex h-9 items-center rounded-[8px] border border-border bg-bg px-3 text-[12.5px] text-fg transition-colors hover:border-control-3 hover:bg-surface-2 hover:text-heading"
                >
                  查看前台 ↗
                </Link>
              )}

              <button
                type="submit"
                disabled={pending}
                className="h-9 cursor-pointer rounded-[8px] bg-heading px-4 text-[13px] font-medium text-bg transition-opacity hover:opacity-88 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending ? "保存中…" : "保存"}
              </button>
            </div>
          </div>
        </div>

        {state.error && (
          <p
            role="alert"
            className="rounded-[10px] border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-[13px] text-red-600 dark:text-red-400"
          >
            {state.error}
          </p>
        )}

        {/* Main 2-Column Studio Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_328px]">
          {/* Left: Writing Canvas */}
          <div className="min-w-0 space-y-5">
            {/* Title & Slug Card */}
            <section className="space-y-4 rounded-[12px] border border-border bg-bg p-5">
              <label className="block">
                <span className={labelClass}>标题</span>
                <input
                  name="title"
                  value={title}
                  onChange={(event) => handleTitleChange(event.target.value)}
                  required
                  maxLength={200}
                  placeholder="给这篇技术方案或文章起个清晰的标题"
                  className="h-11 w-full rounded-[8px] border border-border bg-bg px-3.5 text-[16px] font-medium text-heading outline-none transition-colors placeholder:font-normal placeholder:text-muted focus:border-accent"
                />
              </label>

              <div>
                <span className={labelClass}>访问路径（Slug）</span>
                <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                  <div className="flex min-w-0 flex-1 items-center overflow-hidden rounded-[8px] border border-border bg-bg transition-colors focus-within:border-accent">
                    <span className="shrink-0 border-r border-border bg-surface-2 px-3 py-2 font-mono text-[12px] text-muted">
                      /{type === "solution" ? "solutions" : "articles"}/
                    </span>
                    <input
                      name="slug"
                      value={slug}
                      onChange={(event) => {
                        setSlug(event.target.value);
                        setSlugTouched(true);
                      }}
                      required
                      maxLength={160}
                      placeholder="payment-platform"
                      className="h-9 min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] text-fg outline-none placeholder:text-muted"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={regenerateSlug}
                    className="h-9 shrink-0 cursor-pointer rounded-[8px] border border-border bg-bg px-3 text-[12.5px] text-muted transition-colors hover:border-control-3 hover:bg-surface-2 hover:text-heading"
                  >
                    重新生成
                  </button>
                </div>
                <p className="mt-1.5 text-[11.5px] text-muted">
                  只允许小写字母、数字和连字符；中文标题会自动转为拼音。
                </p>
              </div>
            </section>

            {/* Markdown Editor Card */}
            <section className="overflow-hidden rounded-[12px] border border-border bg-bg">
              {/* Editor Toolbar & Mode Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-2/60 px-3 py-2">
                <div
                  className="flex flex-wrap items-center gap-0.5"
                  role="toolbar"
                  aria-label="Markdown 格式工具栏"
                >
                  {TOOLBAR_ITEMS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      title={item.title}
                      disabled={editorMode === "preview"}
                      onClick={() => insertMarkdown(item)}
                      className="h-7 cursor-pointer rounded-[6px] px-2 font-mono text-[11.5px] text-muted transition-colors hover:bg-bg hover:text-heading disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div
                  className="inline-flex rounded-[7px] border border-border bg-surface-2 p-0.5 text-[12px]"
                  role="tablist"
                  aria-label="编辑器视图模式"
                >
                  {(
                    [
                      { value: "write", label: "编辑" },
                      { value: "split", label: "分栏" },
                      { value: "preview", label: "预览" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.value}
                      type="button"
                      role="tab"
                      aria-selected={editorMode === tab.value}
                      onClick={() => setEditorMode(tab.value)}
                      className={[
                        "cursor-pointer rounded-[5px] px-2.5 py-1 transition-colors",
                        editorMode === tab.value
                          ? "bg-bg font-medium text-heading shadow-2xs"
                          : "text-muted hover:text-fg",
                      ].join(" ")}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Editor & Preview Body */}
              <div
                className={
                  editorMode === "split"
                    ? "grid grid-cols-1 divide-y divide-border xl:grid-cols-2 xl:divide-x xl:divide-y-0"
                    : ""
                }
              >
                {editorMode !== "preview" && (
                  <div className="min-w-0">
                    <textarea
                      ref={textareaRef}
                      value={content}
                      onChange={(event) => setContent(event.target.value)}
                      onKeyDown={handleTextareaKeyDown}
                      spellCheck={false}
                      aria-label="正文（Markdown）"
                      placeholder="## 背景&#10;&#10;写下背景、目标、方案设计与关键取舍…"
                      className="block min-h-[34rem] w-full resize-y bg-bg px-5 py-4 font-mono text-[13.5px] leading-[1.7] text-fg outline-none placeholder:text-muted"
                    />
                  </div>
                )}

                {editorMode !== "write" && (
                  <div className="min-h-[34rem] min-w-0 overflow-y-auto bg-bg px-6 py-5 scroll-thin">
                    <MarkdownPreview content={content} />
                  </div>
                )}
              </div>

              {/* Editor Status Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-2/40 px-4 py-2 text-[11.5px] text-muted">
                <span>支持 GitHub Flavored Markdown（表格、代码围栏、任务列表）</span>
                <span className="tabular-nums">Ctrl + S 快速提交</span>
              </div>
            </section>
          </div>

          {/* Right: Structured Inspector Cards */}
          <aside className="space-y-4">
            {/* Publishing & Taxonomy Card */}
            <section className="space-y-4 rounded-[12px] border border-border bg-bg p-5">
              <h2 className="border-b border-border pb-2.5 text-[14px] font-semibold text-heading">
                发布与分类
              </h2>

              <label className="block">
                <span className={labelClass}>内容类型</span>
                <select
                  name="type"
                  value={type}
                  onChange={(event) => setType(event.target.value as DocType)}
                  className={inputClass}
                >
                  <option value="solution">技术方案</option>
                  <option value="article">文章</option>
                </select>
              </label>

              <label className="block">
                <span className={labelClass}>发布状态</span>
                <select
                  name="status"
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as "draft" | "published")
                  }
                  className={inputClass}
                >
                  <option value="draft">草稿（仅后台可见）</option>
                  <option value="published">已发布（公开可见）</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 flex items-center justify-between text-[12px] font-medium text-fg">
                  <span>摘要</span>
                  <span className="font-normal tabular-nums text-muted">
                    {summary.length} / 300
                  </span>
                </span>
                <textarea
                  name="summary"
                  value={summary}
                  onChange={(event) => setSummary(event.target.value)}
                  maxLength={300}
                  rows={4}
                  placeholder="一两句话说明这篇文档解决什么问题"
                  className="w-full resize-y rounded-[8px] border border-border bg-bg px-3 py-2 text-[13.5px] leading-6 text-fg outline-none transition-colors placeholder:text-muted focus:border-accent"
                />
              </label>

              <div>
                <label className="block">
                  <span className={labelClass}>标签</span>
                  <input
                    name="tags"
                    value={tagsInput}
                    onChange={(event) => setTagsInput(event.target.value)}
                    placeholder="架构, 数据库"
                    className={inputClass}
                  />
                </label>
                <p className="mt-1.5 text-[11.5px] text-muted">
                  用逗号分隔，不存在的标签会在保存时自动创建。
                </p>

                {availableTags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {availableTags.slice(0, 12).map((tagName) => {
                      const selected = activeTags.some(
                        (item) => item.toLowerCase() === tagName.toLowerCase(),
                      );
                      return (
                        <button
                          key={tagName}
                          type="button"
                          onClick={() => toggleTagChip(tagName)}
                          className={[
                            "cursor-pointer rounded-full border px-2.5 py-0.5 text-[11.5px] transition-colors",
                            selected
                              ? "border-heading bg-heading text-bg"
                              : "border-border bg-surface-2 text-fg hover:border-control-3 hover:text-heading",
                          ].join(" ")}
                        >
                          {selected ? `✓ ${tagName}` : `+ ${tagName}`}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Solution Metadata Card */}
            {type === "solution" && (
              <section className="space-y-4 rounded-[12px] border border-border bg-bg p-5">
                <h2 className="border-b border-border pb-2.5 text-[14px] font-semibold text-heading">
                  技术方案元数据
                </h2>

                <label className="block">
                  <span className={labelClass}>所属项目</span>
                  <input
                    name="project"
                    defaultValue={initial?.meta.project ?? ""}
                    maxLength={80}
                    placeholder="例如：支付中台"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>版本号</span>
                  <input
                    name="version"
                    defaultValue={initial?.meta.version ?? ""}
                    maxLength={40}
                    placeholder="例如：v2.0"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>当前阶段</span>
                  <select
                    name="phase"
                    defaultValue={initial?.meta.phase ?? ""}
                    className={inputClass}
                  >
                    <option value="">未设置</option>
                    <option value="设计稿">设计稿</option>
                    <option value="评审中">评审中</option>
                    <option value="已落地">已落地</option>
                    <option value="已下线">已下线</option>
                  </select>
                </label>
              </section>
            )}

            {/* Document Record Info Card */}
            {initial && (
              <section className="space-y-2.5 rounded-[12px] border border-border bg-bg p-5 text-[12.5px]">
                <h2 className="border-b border-border pb-2.5 text-[14px] font-semibold text-heading">
                  文档记录
                </h2>
                <div className="flex items-center justify-between text-muted">
                  <span>文档 ID</span>
                  <span className="font-mono text-fg">#{initial.id}</span>
                </div>
                <div className="flex items-center justify-between text-muted">
                  <span>创建时间</span>
                  <span className="tabular-nums text-fg">
                    {formatDate(initial.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted">
                  <span>最后更新</span>
                  <span className="tabular-nums text-fg">
                    {formatDate(initial.updatedAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted">
                  <span>首次发布</span>
                  <span className="tabular-nums text-fg">
                    {initial.publishedAt ? formatDate(initial.publishedAt) : "未发布"}
                  </span>
                </div>
              </section>
            )}
          </aside>
        </div>
      </form>

      {/* Danger Zone Card (outside main form to avoid nested forms) */}
      {initial && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-red-500/25 bg-bg p-5">
          <div>
            <h2 className="text-[14px] font-semibold text-heading">危险操作</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">
              删除后文档及其标签关联将被永久移除，前台访问路径也会立即失效。
            </p>
          </div>
          <form
            action={deleteDocumentAction}
            onSubmit={(event) => {
              if (!window.confirm("确定删除这篇文档？此操作不可撤销。")) {
                event.preventDefault();
              }
            }}
          >
            <input type="hidden" name="id" value={initial.id} />
            <button
              type="submit"
              className="h-9 cursor-pointer rounded-[8px] border border-red-500/35 bg-red-500/10 px-3.5 text-[13px] font-medium text-red-600 transition-colors hover:bg-red-500/15 dark:text-red-400"
            >
              删除文档
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
