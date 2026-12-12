import Link from "next/link";
import { recoveryList } from "@/lib/admin/recovery";
import { siteNames } from "@/lib/sites";
import { RecoveryControls } from "@/components/admin/recovery-controls";

export const instant = false;
export const metadata = { title: "恢复中心", robots: { index: false, follow: false } };

export default async function RecoveryPage() {
  const { trash, copies } = await recoveryList();
  return (
    <div className="space-y-5">
      <div className="bp-title"><h1>恢复中心</h1></div>
      <p className="text-muted">自动保存不会更新线上内容。回收站保留文档路径和标签，恢复后需重新发布。</p>
      {[
        { title: "自动保存", rows: copies, deleted: false },
        { title: "回收站", rows: trash, deleted: true },
      ].map(({ title, rows, deleted }) => (
        <section key={title} className="bp-panel">
          <h2>{title} · {rows.length}</h2>
          {!rows.length && <p className="bp-empty">暂无内容</p>}
          {rows.map((row) => (
            <div key={row.id} className="flex flex-wrap items-center gap-4 border-t border-border px-5 py-4">
              <div className="min-w-0 flex-1 basis-52">
                <p className="truncate font-medium">{row.title || "无标题文档"}</p>
                <small className="text-muted">{siteNames[row.site]} · {("updatedAt" in row ? row.updatedAt : row.deletedAt)?.toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" })}</small>
              </div>
              {"documentId" in row && (
                <Link className="text-accent" href={`/admin/documents/${row.documentId ?? "new"}?copy=${row.id}`}>继续编辑</Link>
              )}
              <RecoveryControls id={row.id} trash={deleted} />
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
