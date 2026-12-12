"use client";

import { DeleteConfirm } from "./delete-confirm";
import { PublicationReview } from "./publication-review";
import type { BatchReview } from "@/lib/admin/publication";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Plus,
  Inbox,
  CircleCheck,
  CircleAlert,
  X,
  LoaderCircle,
} from "lucide-react";
import {
  batchDeleteDocumentsAction,
  batchUpdateDocumentsStatusAction,
  reviewPublicationAction,
} from "@/app/(admin)/admin/actions";
import type { AdminDocumentSummary, AdminShellData } from "@/lib/admin/types";
import { documentsHref, DOC_TYPES, type Filters } from "@/lib/admin/filters";
import { formatDate } from "@/lib/document-text";
import { TypeTag, Status } from "./document-badges";
import { DocumentFilters } from "./document-filters";
import { publicDocumentUrl, siteNames } from "@/lib/sites";

type Props = {
  docs: AdminDocumentSummary[];
  page: number;
  total: number;
  counts: AdminShellData["counts"];
  allTags: string[];
  filters: Filters;
};
export function DocumentsTable(props: Props) {
  const { filters: f, counts, allTags } = props;
  const title = f.type
    ? DOC_TYPES[f.type]
    : f.status === "draft"
      ? "草稿箱"
      : f.status === "published"
        ? "已发布"
        : "全部文档";
  return (
    <div className="space-y-5">
      <div className="bp-title">
        <h1>{title}</h1>
        <Link
          className="bp-button bp-primary"
          href={`/admin/documents/new?type=${f.type || "solution"}${f.site ? "&site=" + f.site : ""}`}
        >
          <Plus size={16} />
          新建文档
        </Link>
      </div>
      <DocumentFilters filters={f} counts={counts} tags={allTags} />
      <Results key={documentsHref({ ...f, page: 1 })} {...props} />
    </div>
  );
}

function Results({ docs, page, total, filters: f }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selection, setSelection] = useState<number[]>([]);
  const [review, setReview] = useState<BatchReview>();
  const [feedback, setFeedback] = useState<{
    error?: string;
    message: string;
  }>();
  const selected = new Set(selection);
  const onPage = docs.filter((doc) => selected.has(doc.id)).length;
  const all = docs.length > 0 && onPage === docs.length;
  const outsidePage = selection.length - onPage;
  function toggle(ids: number[], add: boolean) {
    setSelection((previous) =>
      add
        ? Array.from(new Set([...previous, ...ids]))
        : previous.filter((id) => !ids.includes(id)),
    );
  }
  function mutate(
    operation: "published" | "draft" | "delete",
    doc?: AdminDocumentSummary,
    approved?: BatchReview,
  ) {
    const ids = approved ? approved.items.map((item) => item.id!) : doc ? [doc.id] : selection;
    if (!ids.length || pending) return;
    setFeedback(undefined);
    startTransition(async () => {
      try {
        if (operation === "published" && !approved) {
          const result = await reviewPublicationAction(ids);
          if (result) setReview(result);
          else setFeedback({ error: "empty", message: "所选文档中没有可发布的草稿。" });
          return;
        }
        const result =
          operation === "delete"
            ? await batchDeleteDocumentsAction(ids)
            : await batchUpdateDocumentsStatusAction(ids, operation, approved?.signature);
        if (result.ok) toggle(ids, false);
        const verb = { published: "发布", draft: "转为草稿", delete: "删除" }[
          operation
        ];
        setFeedback({
          error: result.error,
          message:
            result.error ?? "已" + verb + " " + result.count + " 篇文档。",
        });
      } catch {
        setFeedback({
          error: "network",
          message: "操作失败，请刷新列表后重试。",
        });
      }
    });
  }
  const pages = Math.max(1, Math.ceil(total / f.size));
  const navigate = (patch: Partial<Filters>) =>
    router.push(documentsHref({ ...f, ...patch }), { scroll: false });
  return (
    <section className="bp-panel" aria-busy={pending}>
      {review && (
        <PublicationReview items={review.items}
          onCancel={() => setReview(undefined)}
          onConfirm={() => {
            setReview(undefined);
            mutate("published", undefined, review);
          }}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-3">
          <h2 className="font-semibold text-heading">文档列表</h2>
          <span className="text-[13px] text-muted">共 {total} 条</span>
          {pending && (
            <span
              role="status"
              className="flex items-center gap-1 text-xs text-accent"
            >
              <LoaderCircle size={14} className="animate-spin" />
              正在处理
            </span>
          )}
        </div>
        <select
          className="bp-select"
          aria-label="排序"
          value={f.sort}
          onChange={(e) =>
            navigate({ sort: e.target.value as Filters["sort"], page: 1 })
          }
        >
          <option value="updated_desc">最近更新</option>
          <option value="created_desc">最近创建</option>
          <option value="title_asc">标题排序</option>
        </select>
      </div>
      {feedback && (
        <p
          role="status"
          className={feedback.error ? "bp-message error" : "bp-message"}
        >
          {feedback.error ? (
            <CircleAlert size={16} />
          ) : (
            <CircleCheck size={16} />
          )}
          {feedback.message}
          <button
            aria-label="关闭提示"
            className="ml-auto"
            onClick={() => setFeedback(undefined)}
          >
            <X size={15} />
          </button>
        </p>
      )}
      {selection.length > 0 && (
        <div className="bp-batch">
          <span>
            已选 <b>{selection.length}</b> 篇
            {outsidePage > 0 && <span>（含其他页 {outsidePage} 篇）</span>}
          </span>
          <button disabled={pending} onClick={() => mutate("published")}>
            批量发布
          </button>
          <button disabled={pending} onClick={() => mutate("draft")}>
            转为草稿
          </button>
          <DeleteConfirm
            label="批量删除"
            title={"删除选中的 " + selection.length + " 篇文档？"}
            disabled={pending}
            onConfirm={() => mutate("delete")}
          >
            {outsidePage > 0 && "其中有 " + outsidePage + " 篇来自其他分页。"}
            文档将移至回收站，已发布的页面也将停止访问。
          </DeleteConfirm>
          <button disabled={pending} onClick={() => setSelection([])}>
            取消选择
          </button>
        </div>
      )}
      {docs.length === 0 ? (
        <div className="bp-empty">
          <Inbox size={32} />
          暂无匹配文档
          <Link className="text-accent" href="/admin/documents">
            清空筛选条件
          </Link>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="bp-docs">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      aria-label="全选当前页文档"
                      disabled={pending}
                      ref={(input) => {
                        if (input) input.indeterminate = onPage > 0 && !all;
                      }}
                      checked={all}
                      onChange={() =>
                        toggle(
                          docs.map((d) => d.id),
                          !all,
                        )
                      }
                    />
                  </th>
                  <th>文档标题 / 路径</th>
                  <th>类型</th>
                  <th>状态与阶段</th>
                  <th>标签</th>
                  <th>更新时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((doc) => {
                  const checked = selected.has(doc.id);
                  const href = "/admin/documents/" + doc.id;
                  const path = publicDocumentUrl(doc);
                  const published = doc.status === "published";
                  return (
                    <tr key={doc.id} data-selected={checked}>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={"选择 " + doc.title}
                          disabled={pending}
                          checked={checked}
                          onChange={() => toggle([doc.id], !checked)}
                        />
                      </td>
                      <td>
                        <Link className="font-medium text-heading" href={href}>
                          {doc.title}
                        </Link>
                        <small title={path}>
                          {siteNames[doc.site]} · {new URL(path).pathname}
                        </small>
                        {doc.meta.project && (
                          <small>
                            {doc.meta.project} {doc.meta.version}
                          </small>
                        )}
                      </td>
                      <td>
                        <TypeTag type={doc.type} />
                      </td>
                      <td>
                        <Status status={doc.status} />
                        {doc.meta.phase && <small>{doc.meta.phase}</small>}
                      </td>
                      <td>
                        <div className="flex max-w-52 flex-wrap gap-1">
                          {doc.tags.map((name) => (
                            <Link
                              className="bp-chip"
                              href={documentsHref({ ...f, tag: name, page: 1 })}
                              key={name}
                            >
                              {name}
                            </Link>
                          ))}
                          {!doc.tags.length && "—"}
                        </div>
                      </td>
                      <td className="text-muted">
                        {formatDate(doc.updatedAt)}
                      </td>
                      <td>
                        <div className="flex items-center gap-3 text-accent">
                          <Link href={href}>编辑</Link>
                          <button
                            disabled={pending}
                            onClick={() =>
                              mutate(published ? "draft" : "published", doc)
                            }
                          >
                            {published ? "撤回" : "发布"}
                          </button>
                          {published && <Link href={path}>查看</Link>}
                          <DeleteConfirm
                            label="删除"
                            title="删除这篇文档？"
                            disabled={pending}
                            onConfirm={() => mutate("delete", doc)}
                          >
                            「{doc.title}」将移至回收站。
                            {published && "已发布的页面也将停止访问。"}
                          </DeleteConfirm>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="bp-pagination">
            <span className="mr-auto">
              第 {(page - 1) * f.size + 1} – {Math.min(page * f.size, total)} 条
            </span>
            <select
              className="bp-select"
              aria-label="每页条数"
              value={f.size}
              onChange={(e) =>
                navigate({ size: Number(e.target.value), page: 1 })
              }
            >
              {[10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n} 条/页
                </option>
              ))}
            </select>
            <button
              className="bp-button"
              disabled={page <= 1}
              onClick={() => navigate({ page: page - 1 })}
            >
              上一页
            </button>
            {page} / {pages}
            <button
              className="bp-button"
              disabled={page >= pages}
              onClick={() => navigate({ page: page + 1 })}
            >
              下一页
            </button>
          </div>
        </>
      )}
    </section>
  );
}
