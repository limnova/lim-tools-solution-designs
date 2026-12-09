import type { Metadata } from "next";
import Link from "next/link";
import { listDocumentsForAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/markdown";

export const metadata: Metadata = {
  title: "文档管理",
  robots: { index: false, follow: false },
};

export const instant = false;

const typeLabel = {
  solution: "方案",
  article: "文章",
} as const;

export default async function AdminPage() {
  const docs = await listDocumentsForAdmin();

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-fg">文档</h1>
          <p className="mt-1 text-[13px] text-muted">
            共 {docs.length} 篇，按更新时间排序。
          </p>
        </div>
        <Link
          href="/admin/documents/new"
          className="rounded-md bg-fg px-3.5 py-2 text-[13px] font-medium text-bg transition-opacity hover:opacity-85"
        >
          新建文档
        </Link>
      </header>

      {docs.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-border px-4 py-12 text-center text-sm text-muted">
          还没有文档。点击「新建文档」开始写第一篇。
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-panel text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-3 py-2.5 font-medium">标题</th>
                <th className="px-3 py-2.5 font-medium">类型</th>
                <th className="px-3 py-2.5 font-medium">状态</th>
                <th className="px-3 py-2.5 font-medium">标签</th>
                <th className="px-3 py-2.5 font-medium">更新时间</th>
                <th className="px-3 py-2.5 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {docs.map((doc) => (
                <tr key={doc.id} className="transition-colors hover:bg-subtle/50">
                  <td className="px-3 py-3">
                    <Link
                      href={`/admin/documents/${doc.id}`}
                      className="font-medium text-fg transition-colors hover:text-accent"
                    >
                      {doc.title}
                    </Link>
                    <div className="mt-0.5 font-mono text-[11px] text-muted">
                      /{doc.type === "solution" ? "solutions" : "articles"}/
                      {doc.slug}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-[12px] text-muted">
                    {typeLabel[doc.type]}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={[
                        "rounded-full px-2 py-0.5 text-[11px]",
                        doc.status === "published"
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "bg-amber-500/10 text-amber-700 dark:text-amber-400",
                      ].join(" ")}
                    >
                      {doc.status === "published" ? "已发布" : "草稿"}
                    </span>
                  </td>
                  <td className="max-w-[180px] truncate px-3 py-3 text-[12px] text-muted">
                    {doc.tags.length > 0 ? doc.tags.join("、") : "—"}
                  </td>
                  <td className="px-3 py-3 text-[12px] tabular-nums text-muted">
                    {formatDate(doc.updatedAt)}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Link
                      href={`/admin/documents/${doc.id}`}
                      className="text-[12px] text-muted transition-colors hover:text-fg"
                    >
                      编辑
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
