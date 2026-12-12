"use client";

import { DeleteConfirm } from "./delete-confirm";
import { PublicationReview } from "./publication-review";
import { useAutosave } from "./use-autosave";
import type { loadEditor } from "@/lib/admin/recovery";

import { ArrowLeft, CheckCircle2, LoaderCircle, Save } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  createDocumentAction,
  deleteDocumentAction,
  updateDocumentAction,
} from "@/app/(admin)/admin/actions";
import type { DocumentFormState } from "@/lib/action-state";
import type { AdminDocument } from "@/lib/admin/types";
import { formatDate, readingTime } from "@/lib/document-text";
import type { DocType } from "@/lib/navigation";
import { SITE_IDS, siteNames, siteOrigins, publicDocumentUrl, type Site } from "@/lib/sites";
import { slugifyTitle } from "@/lib/slug";
import { MarkdownEditor } from "./markdown-editor";
import { parseTagNames } from "@/lib/admin/tags";
import { appendRequirement } from "@/lib/admin/templates";
import { AssetUpload } from "./asset-upload";
import { insertAsset } from "@/lib/admin/asset-links";
const initialState: DocumentFormState = {};

const inputClass =
  "h-9 w-full rounded-[8px] border border-border bg-bg px-3 text-[13.5px] text-fg outline-none transition-colors placeholder:text-muted focus:border-accent";

const labelClass = "mb-1.5 block text-[12px] font-medium text-fg";

export function DocumentForm({
  mode,
  editor,
  initial,
  defaultType = "solution",
  defaultSite = "personal",
  availableTags = [],
}: {
  mode: "create" | "edit";
  editor: Awaited<ReturnType<typeof loadEditor>>;
  initial?: AdminDocument;
  defaultType?: DocType;
  defaultSite?: Site;
  availableTags?: string[];
}) {
  const action = mode === "edit" ? updateDocumentAction : createDocumentAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const deleteForm = useRef<HTMLFormElement>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const reviewed = useRef<HTMLInputElement>(null);
  const [reviewOpen, setReviewOpen] = useState(false);

  const recovered = editor.fields;
  const [token] = useState(editor.token);
  const [title, setTitle] = useState(recovered?.title ?? initial?.title ?? "");
  const [slug, setSlug] = useState(recovered?.slug ?? initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit" || !!recovered?.slug);
  const [content, setContent] = useState(recovered?.content ?? initial?.content ?? "");
  const [summary, setSummary] = useState(recovered?.summary ?? initial?.summary ?? "");
  const [tagsInput, setTagsInput] = useState(
    recovered?.tags ?? initial?.tagNames.join(", ") ?? "",
  );
  const [type, setType] = useState<DocType>(recovered?.type ?? initial?.type ?? defaultType);
  const [site, setSite] = useState<Site>(recovered?.site ?? initial?.site ?? defaultSite);
  const [status, setStatus] = useState<"draft" | "published">(
    initial?.status ?? "draft",
  );
  const [project, setProject] = useState(recovered?.project ?? initial?.meta.project ?? "");
  const projectListId = useId();
  const [sortOrder, setSortOrder] = useState(recovered?.sortOrder ?? initial?.sortOrder?.toString() ?? "");
  const [version, setVersion] = useState(recovered?.version ?? initial?.meta.version ?? "");
  const [phase, setPhase] = useState(recovered?.phase ?? initial?.meta.phase ?? "");
  const [solutionId, setSolutionId] = useState(
    recovered ? recovered.solutionId ?? null : initial?.solutionId ?? null,
  );
  const solutions = editor.solutions.filter((solution) => solution.site === site);

  const stats = useMemo(() => {
    const trimmed = content.trim();
    const chars = trimmed.replace(/\s+/g, "").length;
    const minutes = trimmed ? readingTime(trimmed) : 0;
    return { chars, minutes };
  }, [content]);

  const activeTags = useMemo(() => parseTagNames(tagsInput), [tagsInput]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (!pending && !reviewOpen) formRef.current?.requestSubmit();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pending, reviewOpen]);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(value.trim() ? slugifyTitle(value) : "");
  }

  function regenerateSlug() {
    setSlug(slugifyTitle(title));
    setSlugTouched(true);
  }

  function toggleTagChip(tagName: string) {
    const current = parseTagNames(tagsInput);
    const exists = current.some(
      (item) => item.toLowerCase() === tagName.toLowerCase(),
    );
    const next = exists
      ? current.filter((item) => item.toLowerCase() !== tagName.toLowerCase())
      : [...current, tagName];
    setTagsInput(next.join(", "));
  }

  const dirty = initial
    ? title.trim() !== initial.title ||
      site !== initial.site ||
      solutionId !== initial.solutionId ||
      status !== initial.status ||
      type !== initial.type ||
      slug !== initial.slug ||
      content.trim() !== initial.content.trim() ||
      summary.trim() !== initial.summary ||
      project.trim() !== (initial.meta.project ?? "") ||
      sortOrder !== (initial.sortOrder?.toString() ?? "") ||
      (type === "solution" &&
        (version !== (initial.meta.version ?? "") ||
          phase !== (initial.meta.phase ?? ""))) ||
      [...activeTags].sort().join(",") !==
        [...initial.tagNames].sort().join(",")
    : Boolean(
        title ||
        slug ||
        content ||
        summary ||
        tagsInput ||
        project ||
        sortOrder ||
        version ||
        phase ||
        type !== defaultType ||
        site !== defaultSite ||
        solutionId ||
        status !== "draft",
      );

  const autosave = useAutosave(token, initial?.id ?? null, dirty, pending, {
    title, slug, summary, type, site, content, tags: tagsInput, status, project, version, phase, solutionId, sortOrder,
  });

  useEffect(() => {
    if (!dirty || autosave === "已自动保存") return;
    function preventLoss(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", preventLoss);
    return () => window.removeEventListener("beforeunload", preventLoss);
  }, [dirty, autosave]);
  const publicHref = initial?.status === "published"
    ? publicDocumentUrl(initial)
    : null;

  return (
    <div className="bp-editor space-y-5">
      {reviewOpen && (
        <PublicationReview items={[{ site, slug, title, type, content, summary }]}
          onCancel={() => setReviewOpen(false)}
          onConfirm={() => {
            setReviewOpen(false);
            if (!reviewed.current) return;
            reviewed.current.value = "yes";
            formRef.current?.requestSubmit();
            reviewed.current.value = "";
          }}
        />
      )}
      <form ref={formRef} action={formAction} className="space-y-5"
        onSubmit={(event) => {
          if (status === "published" && reviewed.current?.value !== "yes") {
            event.preventDefault();
            setReviewOpen(true);
          }
        }}>
        <input ref={reviewed} type="hidden" name="reviewed" defaultValue="" />
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="base" value={initial?.updatedAt ?? ""} />
        {initial && <input type="hidden" name="id" value={initial.id} />}
        <input type="hidden" name="content" value={content} />

        {/* Sticky Top Action Bar */}
        <div className="sm:sticky top-[72px] z-20 rounded-[8px] border border-border bg-bg/95 px-3 sm:px-5 py-3 shadow-xs backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href={`/admin/documents?site=${initial?.site ?? defaultSite}`}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[7px] border border-border bg-bg px-2.5 text-[12.5px] text-muted transition-colors hover:border-control-3 hover:text-heading"
              >
                <ArrowLeft size={14} /> <span className="sr-only sm:not-sr-only">文档列表</span>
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
                        ? "bg-emerald-500/10 text-emerald-700"
                        : "bg-amber-500/10 text-amber-700",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "size-1.5 rounded-full",
                        status === "published"
                          ? "bg-emerald-500"
                          : "bg-amber-500",
                      ].join(" ")}
                    />
                    {siteNames[site]} · {status === "published"
                      ? initial?.status === "published"
                        ? "已发布"
                        : "待发布"
                      : initial?.status === "published"
                        ? "待撤回"
                        : "草稿"}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] tabular-nums text-muted">
                  {stats.chars} 字
                  {stats.minutes > 0 ? ` · 约 ${stats.minutes} 分钟阅读` : ""}
                  {initial ? ` · 更新于 ${formatDate(initial.updatedAt)}` : ""}
                </p>
              </div>
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
              <span
                role="status"
                className="inline-flex empty:hidden items-center gap-1.5 text-xs"
              >
                {pending ? null : dirty ? (
                  <>
                    <span className="size-1.5 rounded-full bg-amber-500" />
                    {autosave}
                  </>
                ) : state.saved ? (
                  <>
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    已保存
                  </>
                ) : null}
              </span>
              {publicHref && status === "published" && initial?.site === site && (
                <Link
                  href={publicHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center rounded-[8px] border border-border bg-bg px-3 text-[12.5px] text-fg transition-colors hover:border-control-3 hover:bg-surface-2 hover:text-heading"
                >
                  查看前台 ↗
                </Link>
              )}

              <button
                type="submit"
                disabled={pending}
                title="保存（Ctrl / ⌘ + S）"
                className="inline-flex items-center gap-2 h-9 cursor-pointer bp-primary rounded-[6px] px-3 sm:px-5 text-[13px] font-medium text-bg transition-opacity hover:opacity-88 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )}{" "}
                {pending ? "保存中…" : "保存"}
              </button>
            </div>
          </div>
        </div>

        {dirty && recovered && (
          <p className="bp-panel p-4 text-sm">已载入副本。保存前请核对站点和发布状态，线上内容尚未改变。</p>
        )}
        {state.error && (
          <p
            role="alert"
            className="rounded-[10px] border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-[13px] text-red-600"
          >
            {state.error}
          </p>
        )}

        {/* Main 2-Column Studio Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          {/* Left: Writing Canvas */}
          <div className="min-w-0 space-y-5">
            {/* Title & Slug Card */}
            <section className="space-y-4 rounded-[8px] border border-border bg-bg p-5">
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

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="bp-button" onClick={() => setContent(appendRequirement)}>
                {content ? "在文末追加需求模板" : "插入需求模板"}
              </button>
              <AssetUpload label="上传并插入附件" onUpload={(asset) => {
                setContent((text) => (text ? text + "\n\n" : "") + insertAsset(asset));
              }} />
            </div>
            <MarkdownEditor content={content} setContent={setContent} />
          </div>
          {/* Right: Structured Inspector Cards */}
          <aside className="space-y-4">
            {/* Publishing & Taxonomy Card */}
            <section className="space-y-4 rounded-[8px] border border-border bg-bg p-5">
              <h2 className="border-b border-border pb-2.5 text-[14px] font-semibold text-heading">
                发布与分类
              </h2>

              <div>
                <label className="block">
                  <span className={labelClass}>发布站点</span>
                  <select
                    name="site"
                    value={site}
                    onChange={(event) => {
                      setSite(event.target.value as Site);
                      setSolutionId(null);
                    }}
                    className={inputClass}
                  >
                    {SITE_IDS.map((id) => (
                      <option key={id} value={id}>{siteNames[id]}</option>
                    ))}
                  </select>
                </label>
                <p className="mt-1.5 break-all text-xs text-muted">
                  {siteOrigins[site]}
                </p>
                {initial?.status === "published" && site !== initial.site && (
                  <p role="status" className="mt-2 text-xs leading-5 text-amber-700">
                    保存后，{siteNames[initial.site]}的原链接将失效。
                    {status === "published" && `文档将在${siteNames[site]}公开。`}
                  </p>
                )}
              </div>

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
                <span className={labelClass}>关联技术方案</span>
                <select name="solutionId" value={solutionId ?? ""} className={inputClass}
                  onChange={(event) => setSolutionId(Number(event.target.value) || null)}>
                  <option value="">不关联</option>
                  {solutionId && !solutions.some((s) => s.id === solutionId) && (
                    <option value={solutionId}>原方案已不可用，请重新选择</option>
                  )}
                  {solutions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}{item.status === "draft" ? "（草稿）" : ""}
                    </option>
                  ))}
                </select>
                <span className="mt-1 block text-xs text-muted">仅展示本站已发布的方案。切换站点将解除关联。</span>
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
                              ? "border-accent bg-accent/10 text-accent"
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

              <section className="space-y-4 rounded-[8px] border border-border bg-bg p-5">
                <h2 className="border-b border-border pb-2.5 text-[14px] font-semibold text-heading">
                  项目与排序
                </h2>

                <label className="block">
                  <span className={labelClass}>所属项目</span>
                  <input
                    name="project"
                    list={projectListId}
                    value={project}
                    onChange={(e) => setProject(e.target.value)}
                    maxLength={80}
                    placeholder="例如：支付中台"
                    className={inputClass}
                  />
                  <datalist id={projectListId}>
                    {editor.projects.filter((row) => row.site === site).map((row) => (
                      <option key={row.name} value={row.name} />
                    ))}
                  </datalist>
                </label>

                <label className="block">
                  <span className={labelClass}>站内排序</span>
                  <input type="number" name="sortOrder" min={1} max={999999} step={1}
                    className={inputClass} placeholder="默认按发布时间"
                    value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} />
                  <span className="mt-1 block text-xs text-muted">数字越小越靠前，留空排在手动排序之后。</span>
                </label>
              </section>

            {type === "solution" && (
              <section className="space-y-4 rounded-[8px] border border-border bg-bg p-5">
                <h2 className="border-b border-border pb-2.5 text-[14px] font-semibold text-heading">技术方案元数据</h2>
                <label className="block">
                  <span className={labelClass}>版本号</span>
                  <input
                    name="version"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    maxLength={40}
                    placeholder="例如：v2.0"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>当前阶段</span>
                  <select
                    name="phase"
                    value={phase}
                    onChange={(e) => setPhase(e.target.value)}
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

            {initial && (
              <details className="bp-panel p-4">
                <summary className="cursor-pointer font-medium">历史版本 · {editor.history.length}</summary>
                <p className="my-3 text-xs text-muted">选择版本载入编辑器，保存后生效。</p>
                {editor.history.map((item) => (
                  <Link key={item.id} href={`/admin/documents/${initial.id}?revision=${item.id}`}
                    className="block border-t border-border py-2 text-sm text-accent">
                    <span className="block truncate">{item.title}</span>
                    <small className="text-muted">{item.savedAt.slice(0, 19).replace("T", " ")} UTC</small>
                  </Link>
                ))}
              </details>
            )}

            {/* Document Record Info Card */}
            {initial && (
              <section className="space-y-2.5 rounded-[8px] border border-border bg-bg p-5 text-[12.5px]">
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
                    {initial.publishedAt
                      ? formatDate(initial.publishedAt)
                      : "未发布"}
                  </span>
                </div>
              </section>
            )}
          </aside>
        </div>
      </form>

      {/* Danger Zone Card (outside main form to avoid nested forms) */}
      {initial && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[8px] border border-red-500/25 bg-bg p-5">
          <div>
            <h2 className="text-[14px] font-semibold text-heading">危险操作</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">
              文档移入回收站后前台链接立即失效，可在恢复中心找回。
            </p>
          </div>
          <form ref={deleteForm} action={deleteDocumentAction}>
            <input type="hidden" name="id" value={initial.id} />
            <DeleteConfirm
              label="删除文档"
              title="删除这篇文档？"
              disabled={pending}
              className="bp-button bp-danger-outline"
              onConfirm={() => deleteForm.current?.requestSubmit()}
            >
              「{initial.title}」将移入回收站。
              {dirty && "未保存的修改也将丢失。"}
            </DeleteConfirm>
          </form>
        </section>
      )}
    </div>
  );
}
