import type { Metadata } from "next";
import Link from "next/link";
import {
  Files,
  Layers,
  FileText,
  Tags,
  Plus,
  PenLine,
  ChevronRight,
  SquareArrowOutUpRight,
} from "lucide-react";
import { getAdminDashboardData } from "@/lib/admin/overview";
import { documentsHref } from "@/lib/admin/filters";
import { formatDate } from "@/lib/markdown";
import { TypeTag, Status } from "@/components/admin/document-badges";
import { publicDocumentUrl, siteNames } from "@/lib/sites";

export const metadata: Metadata = {
  title: "工作台",
  robots: { index: false, follow: false },
};
export const instant = false;
type Dashboard = Awaited<ReturnType<typeof getAdminDashboardData>>;

function Metrics({ counts: c }: { counts: Dashboard["counts"] }) {
  const metrics = [
    {
      label: "全部文档",
      value: c.totalDocs,
      icon: Files,
      href: documentsHref({}),
      color: "blue",
    },
    {
      label: "技术方案",
      value: c.solutionCount,
      icon: Layers,
      href: documentsHref({ type: "solution" }),
      color: "violet",
    },
    {
      label: "技术文章",
      value: c.articleCount,
      icon: FileText,
      href: documentsHref({ type: "article" }),
      color: "cyan",
    },
    {
      label: "标签总数",
      value: c.tagCount,
      icon: Tags,
      href: "/admin/tags",
      color: "orange",
    },
  ];
  return (
    <section
      aria-label="核心数据指标"
      className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4"
    >
      {metrics.map((m) => (
        <Link key={m.label} href={m.href} className="bp-panel bp-metric">
          <span className={"bp-icon " + m.color}>
            <m.icon size={23} />
          </span>
          <div>
            <span className="text-muted">{m.label}</span>
            <strong>{m.value}</strong>
          </div>
          <ChevronRight
            size={15}
            className="ml-auto hidden text-muted-strong sm:block"
          />
        </Link>
      ))}
    </section>
  );
}
function Distribution({
  counts,
  phaseDistribution,
}: Pick<Dashboard, "counts" | "phaseDistribution">) {
  const rate = counts.totalDocs
    ? Math.round((counts.publishedCount / counts.totalDocs) * 100)
    : 0;
  return (
    <section className="bp-panel">
      <h2>发布概况</h2>
      <div className="flex items-center justify-evenly gap-4 p-5">
        <div
          className="bp-donut"
          style={{
            background: `conic-gradient(var(--primary) ${rate}%, var(--gray-c1) 0)`,
          }}
        >
          <div>
            <strong>{rate}%</strong>发布率
          </div>
        </div>
        <div className="space-y-4">
          {(["published", "draft"] as const).map((status) => (
            <Link
              key={status}
              className="flex items-center justify-between gap-5"
              href={documentsHref({ status })}
            >
              <Status status={status} />
              <b>
                {status === "published"
                  ? counts.publishedCount
                  : counts.draftCount}
              </b>
            </Link>
          ))}
        </div>
      </div>
      <div className="border-t border-border p-5">
        <h3 className="mb-4 font-medium text-heading">方案阶段分布</h3>
        {phaseDistribution.map(({ phase, count }) => (
          <Link
            key={phase}
            href={documentsHref({ type: "solution", phase })}
            className="mt-3 flex items-center gap-3 text-[13px]"
          >
            <span className="w-12 truncate" title={phase}>
              {phase}
            </span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-control-1">
              <span
                className="block h-full rounded-full bg-accent"
                style={{
                  width: counts.solutionCount
                    ? (count / counts.solutionCount) * 100 + "%"
                    : 0,
                }}
              />
            </span>
            <span className="min-w-5 text-right tabular-nums">{count}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
export default async function AdminDashboardPage() {
  const { counts, recentDocs, draftDocs, phaseDistribution, topTags } =
    await getAdminDashboardData();
  return (
    <div className="space-y-5">
      <div className="bp-title">
        <h1>工作台</h1>
        <div className="flex gap-3">
          <Link href="/admin/documents/new?type=article" className="bp-button">
            <PenLine size={15} />
            写新文章
          </Link>
          <Link
            href="/admin/documents/new?type=solution"
            className="bp-button bp-primary"
          >
            <Plus size={16} />
            新建技术方案
          </Link>
        </div>
      </div>
      <Metrics counts={counts} />
      <div className="bp-dashboard">
        <div className="min-w-0 space-y-5">
          <section className="bp-panel">
            <h2>
              最近更新
              <Link href="/admin/documents">
                全部文档 <ChevronRight size={14} />
              </Link>
            </h2>
            {!recentDocs.length ? (
              <p className="bp-empty">还没有文档</p>
            ) : (
              <table className="bp-recent">
                <thead>
                  <tr>
                    <th>文档标题</th>
                    <th>类型</th>
                    <th>状态</th>
                    <th>更新日期</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {recentDocs.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <Link
                          href={"/admin/documents/" + doc.id}
                          className="line-clamp-2 font-medium text-heading"
                        >
                          {doc.title}
                        </Link>
                        <Link className="text-xs text-muted" href={documentsHref({ site: doc.site })}>
                          {siteNames[doc.site]}
                        </Link>
                      </td>
                      <td>
                        <TypeTag type={doc.type} />
                      </td>
                      <td>
                        <Status status={doc.status} />
                      </td>
                      <td className="text-[13px] text-muted">
                        {formatDate(doc.updatedAt)}
                      </td>
                      <td>
                        <div className="flex items-center gap-3 text-accent">
                          <Link href={"/admin/documents/" + doc.id}>编辑</Link>
                          {doc.status === "published" && (
                            <Link
                              aria-label={"查看" + doc.title}
                              title="前台查看"
                              href={publicDocumentUrl(doc)}
                            >
                              <SquareArrowOutUpRight size={14} />
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          <section className="bp-panel">
            <h2>
              待发布草稿
              <Link href="/admin/documents?status=draft">
                草稿箱 <ChevronRight size={14} />
              </Link>
            </h2>
            {draftDocs.length ? (
              draftDocs.map((doc) => (
                <Link
                  key={doc.id}
                  className="flex items-center gap-3 border-b border-border px-5 py-4 last:border-0"
                  href={"/admin/documents/" + doc.id}
                >
                  <TypeTag type={doc.type} />
                  <span className="shrink-0 text-xs text-muted">{siteNames[doc.site]}</span>
                  <span className="truncate">{doc.title}</span>
                  <span className="ml-auto shrink-0 text-accent">继续写</span>
                </Link>
              ))
            ) : (
              <div className="bp-empty">
                <PenLine size={24} />
                <span>暂无待发布草稿</span>
                <Link
                  href="/admin/documents/new"
                  className="text-accent text-[13px]"
                >
                  开始写作
                </Link>
              </div>
            )}
          </section>
        </div>
        <div className="min-w-0 space-y-5">
          <Distribution counts={counts} phaseDistribution={phaseDistribution} />
          <section className="bp-panel">
            <h2>
              热门标签
              <Link href="/admin/tags">
                管理标签 <ChevronRight size={14} />
              </Link>
            </h2>
            <div className="flex flex-wrap gap-2.5 p-5">
              {topTags.length
                ? topTags.map((t) => (
                    <Link
                      key={t.id}
                      className="bp-chip"
                      href={documentsHref({ tag: t.name })}
                    >
                      {t.name} <span>{t.totalCount}</span>
                    </Link>
                  ))
                : "暂无标签"}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
