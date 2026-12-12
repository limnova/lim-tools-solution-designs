import Link from "next/link";
import { listActivity } from "@/lib/admin/activity";
import { publicDocumentUrl, siteNames } from "@/lib/sites";
import type { SearchParams } from "@/lib/admin/filters";

export const instant = false;
export const metadata = { title: "操作记录", robots: { index: false, follow: false } };

const labels = {
  create: "新建", edit: "编辑", move: "地址变更", publish: "发布",
  withdraw: "撤回", trash: "移至回收站", restore: "恢复草稿", purge: "永久删除",
};

export default async function ActivityPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const page = Math.min(1000000, Math.max(1, Math.trunc(Number(params.page)) || 1));
  const id = Number(params.id);
  const documentId = Number.isSafeInteger(id) && id > 0 ? id : undefined;
  const { rows, more } = await listActivity(page, documentId);
  const href = (n: number) => `/admin/activity?page=${n}${documentId ? "&id=" + documentId : ""}`;
  return (
    <div className="space-y-5">
      <div className="bp-title">
        <h1>操作记录{documentId ? " · #" + documentId : ""}</h1>
        {documentId && <Link className="bp-button" href="/admin/activity">全部记录</Link>}
      </div>
      <section className="bp-panel">
        {!rows.length && <p className="bp-empty">暂无操作记录</p>}
        {rows.map((row) => (
          <article key={row.id} className="flex flex-wrap items-start gap-4 border-b border-border p-5">
            <span className="bp-chip">{labels[row.action]}</span>
            <div className="min-w-0 flex-1 basis-60">
              <Link className="font-medium text-heading" href={"/admin/activity?id=" + row.documentId}>
                {row.title} · #{row.documentId}
              </Link>
              <p className="mt-1 break-all text-xs text-muted">
                {siteNames[row.site]} · {row.previousUrl && row.previousUrl + " → "}{publicDocumentUrl(row)}
              </p>
            </div>
            <time className="text-xs text-muted">{row.createdAt.toLocaleString("zh-CN", {timeZone: "Asia/Shanghai"})}</time>
          </article>
        ))}
        <div className="bp-pagination">
          {page > 1 && <Link href={href(page - 1)}>上一页</Link>}
          第 {page} 页
          {more && <Link href={href(page + 1)}>下一页</Link>}
        </div>
      </section>
    </div>
  );
}
