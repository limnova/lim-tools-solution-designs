"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import {
  createDocumentAction,
  deleteDocumentAction,
  updateDocumentAction,
} from "@/app/(admin)/admin/actions";
import type { DocumentFormState } from "@/lib/action-state";
import type { AdminDocument } from "@/lib/admin";
import { slugifyTitle } from "@/lib/slug";
import { MarkdownPreview } from "./markdown-preview";

const initialState: DocumentFormState = {};

const inputClass =
  "h-10 w-full rounded-md border border-border bg-bg px-3 text-sm text-fg outline-none transition-colors placeholder:text-muted focus:border-accent";

const labelClass = "mb-1.5 block text-[12px] font-medium text-fg";

export function DocumentForm({
  mode,
  initial,
}: {
  mode: "create" | "edit";
  initial?: AdminDocument;
}) {
  const action =
    mode === "edit" ? updateDocumentAction : createDocumentAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [content, setContent] = useState(initial?.content ?? "");
  const [type, setType] = useState<"solution" | "article">(
    initial?.type ?? "solution",
  );

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(slugifyTitle(value));
  }

  function regenerateSlug() {
    setSlug(slugifyTitle(title));
    setSlugTouched(true);
  }

  return (
    <>
      <form action={formAction} className="space-y-6">
        {initial && <input type="hidden" name="id" value={initial.id} />}
        <input type="hidden" name="content" value={content} />

        <div className="flex flex-wrap items-center gap-3 border-b border-border pb-5">
          <div>
            <Link
              href="/admin"
              className="text-[12px] text-muted transition-colors hover:text-fg"
            >
              ← 返回文档列表
            </Link>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-fg">
              {mode === "create" ? "新建文档" : "编辑文档"}
            </h1>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {state.saved && (
              <span className="text-[12px] text-emerald-600 dark:text-emerald-400">
                已保存
              </span>
            )}
            <button
              type="submit"
              disabled={pending}
              className="h-9 rounded-md bg-fg px-4 text-[13px] font-medium text-bg transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? "保存中…" : "保存"}
            </button>
          </div>
        </div>

        {state.error && (
          <p
            role="alert"
            className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-[13px] text-red-600 dark:text-red-400"
          >
            {state.error}
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-5">
            <label className="block">
              <span className={labelClass}>标题</span>
              <input
                name="title"
                value={title}
                onChange={(event) => handleTitleChange(event.target.value)}
                required
                maxLength={200}
                placeholder="给这篇文档起个标题"
                className={inputClass}
              />
            </label>

            <div>
              <span className={labelClass}>Slug</span>
              <div className="flex gap-2">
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
                  className={`${inputClass} font-mono`}
                />
                <button
                  type="button"
                  onClick={regenerateSlug}
                  className="shrink-0 rounded-md border border-border px-3 text-[12px] text-muted transition-colors hover:bg-subtle hover:text-fg"
                >
                  重新生成
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-muted">
                只允许小写字母、数字和连字符；中文标题会转成拼音。
              </p>
            </div>

            <div>
              <span className={labelClass}>正文（Markdown）</span>
              <Tabs.Root defaultValue="write">
                <Tabs.List className="inline-flex gap-0.5 rounded-md border border-border bg-panel p-0.5">
                  <Tabs.Tab
                    value="write"
                    className="rounded px-3 py-1 text-[12px] text-muted transition-colors data-[selected]:bg-bg data-[selected]:text-fg data-[selected]:shadow-sm"
                  >
                    编辑
                  </Tabs.Tab>
                  <Tabs.Tab
                    value="preview"
                    className="rounded px-3 py-1 text-[12px] text-muted transition-colors data-[selected]:bg-bg data-[selected]:text-fg data-[selected]:shadow-sm"
                  >
                    预览
                  </Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="write" keepMounted className="mt-3">
                  <textarea
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    spellCheck={false}
                    placeholder="## 背景&#10;&#10;写下背景、目标、方案和取舍…"
                    className="min-h-[30rem] w-full resize-y rounded-lg border border-border bg-bg px-4 py-3 font-mono text-[13px] leading-6 text-fg outline-none transition-colors placeholder:text-muted focus:border-accent"
                  />
                </Tabs.Panel>

                <Tabs.Panel value="preview" className="mt-3">
                  <div className="min-h-[30rem] rounded-lg border border-border bg-bg px-5 py-4">
                    <MarkdownPreview content={content} />
                  </div>
                </Tabs.Panel>
              </Tabs.Root>
            </div>
          </div>

          <aside className="space-y-5">
            <label className="block">
              <span className={labelClass}>类型</span>
              <select
                name="type"
                value={type}
                onChange={(event) =>
                  setType(event.target.value as "solution" | "article")
                }
                className={inputClass}
              >
                <option value="solution">技术方案</option>
                <option value="article">文章</option>
              </select>
            </label>

            {type === "solution" && (
              <>
                <label className="block">
                  <span className={labelClass}>项目</span>
                  <input
                    name="project"
                    defaultValue={initial?.meta.project ?? ""}
                    maxLength={80}
                    placeholder="支付中台"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>版本</span>
                  <input
                    name="version"
                    defaultValue={initial?.meta.version ?? ""}
                    maxLength={40}
                    placeholder="v2.0"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>阶段</span>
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
              </>
            )}

            <label className="block">
              <span className={labelClass}>状态</span>
              <select
                name="status"
                defaultValue={initial?.status ?? "draft"}
                className={inputClass}
              >
                <option value="draft">草稿</option>
                <option value="published">已发布</option>
              </select>
            </label>

            <label className="block">
              <span className={labelClass}>摘要</span>
              <textarea
                name="summary"
                defaultValue={initial?.summary ?? ""}
                maxLength={300}
                rows={4}
                placeholder="一两句话说明这篇文档解决什么问题"
                className="w-full resize-y rounded-md border border-border bg-bg px-3 py-2 text-sm leading-6 text-fg outline-none transition-colors placeholder:text-muted focus:border-accent"
              />
            </label>

            <label className="block">
              <span className={labelClass}>标签</span>
              <input
                name="tags"
                defaultValue={initial?.tagNames.join(", ") ?? ""}
                placeholder="架构, 数据库"
                className={inputClass}
              />
              <span className="mt-1.5 block text-[11px] text-muted">
                用逗号分隔，不存在的标签会自动创建。
              </span>
            </label>
          </aside>
        </div>
      </form>

      {initial && (
        <form
          action={deleteDocumentAction}
          onSubmit={(event) => {
            if (!window.confirm("确定删除这篇文档？此操作不可撤销。")) {
              event.preventDefault();
            }
          }}
          className="mt-10 border-t border-border pt-6"
        >
          <input type="hidden" name="id" value={initial.id} />
          <button
            type="submit"
            className="text-[12px] text-red-600 transition-colors hover:underline dark:text-red-400"
          >
            删除文档
          </button>
        </form>
      )}
    </>
  );
}
