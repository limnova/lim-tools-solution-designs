import type { Metadata } from "next";
import Link from "next/link";
import { getAdminDashboardData } from "@/lib/admin";
import { formatDate } from "@/lib/markdown";

export const metadata: Metadata = {
  title: "工作台",
  robots: { index: false, follow: false },
};

export const instant = false;

const typeLabel = {
  solution: "技术方案",
  article: "技术文章",
} as const;

export default async function AdminDashboardPage() {
  const data = await getAdminDashboardData();
  const { counts, recentDocs, draftDocs, phaseDistribution, topTags } = data;

  const landedCount =
    phaseDistribution.find((item) => item.phase === "已落地")?.count ?? 0;
  const publishedRate =
    counts.totalDocs > 0
      ? Math.round((counts.publishedCount / counts.totalDocs) * 100)
      : 0;
  const maxPhaseCount = Math.max(
    1,
    ...phaseDistribution.map((item) => item.count),
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="flex flex-wrap items-end justify-between gap-4 rounded-[12px] border border-border bg-bg p-6">
        <div>
          <p className="text-[12px] font-medium text-muted">蓝本 · 内容工作台</p>
          <h1 className="mt-1 text-[24px] font-semibold leading-[1.3] tracking-[-0.02em] text-heading">
            工作台
          </h1>
          <p className="mt-1.5 text-[14px] text-muted">
            集中管理技术方案、文章内容与标签索引，保持知识库结构清晰、发布可控。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/documents/new?type=solution"
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-heading px-3.5 text-[13px] font-medium text-bg transition-opacity hover:opacity-88"
          >
            <span>+ 新建技术方案</span>
          </Link>
          <Link
            href="/admin/documents/new?type=article"
            className="inline-flex h-9 items-center rounded-[8px] border border-border bg-bg px-3.5 text-[13px] font-medium text-heading transition-colors hover:border-control-3 hover:bg-surface-2"
          >
            写新文章
          </Link>
          <Link
            href="/admin/documents"
            className="inline-flex h-9 items-center rounded-[8px] border border-border bg-surface-2 px-3.5 text-[13px] text-fg transition-colors hover:border-control-3 hover:text-heading"
          >
            管理全部文档 →
          </Link>
        </div>
      </section>

      {/* KPI Cards */}
      <section aria-label="核心数据指标" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/admin/documents"
          className="group rounded-[12px] border border-border bg-bg p-5 transition-colors hover:border-control-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-muted">全部文档</span>
            <span className="grid size-8 place-items-center rounded-[8px] bg-surface-2 text-muted transition-colors group-hover:text-heading">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
                <path
                  d="M5 3.5h6.5L15.5 7.5V16.5H5V3.5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M11.5 3.5V7.5h4" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </span>
          </div>
          <p className="mt-3 text-[28px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-heading">
            {counts.totalDocs}
          </p>
          <div className="mt-3 flex items-center gap-2 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              已发布 {counts.publishedCount}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-amber-500" />
              草稿 {counts.draftCount}
            </span>
          </div>
        </Link>

        <Link
          href="/admin/documents?type=solution"
          className="group rounded-[12px] border border-border bg-bg p-5 transition-colors hover:border-control-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-muted">技术方案</span>
            <span className="grid size-8 place-items-center rounded-[8px] bg-surface-2 text-muted transition-colors group-hover:text-heading">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
                <path
                  d="M4 6.5 10 3.5l6 3-6 3-6-3Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M4 10l6 3 6-3M4 13.5l6 3 6-3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
          <p className="mt-3 text-[28px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-heading">
            {counts.solutionCount}
          </p>
          <p className="mt-3 text-[12px] text-muted">
            已落地 <span className="tabular-nums text-fg">{landedCount}</span> 篇 · 架构与工程决策
          </p>
        </Link>

        <Link
          href="/admin/documents?type=article"
          className="group rounded-[12px] border border-border bg-bg p-5 transition-colors hover:border-control-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-muted">技术文章</span>
            <span className="grid size-8 place-items-center rounded-[8px] bg-surface-2 text-muted transition-colors group-hover:text-heading">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
                <path
                  d="M4.5 5.5h11M4.5 9h11M4.5 12.5h7M4.5 16h5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </div>
          <p className="mt-3 text-[28px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-heading">
            {counts.articleCount}
          </p>
          <p className="mt-3 text-[12px] text-muted">
            全站发布率 <span className="tabular-nums text-fg">{publishedRate}%</span>
          </p>
        </Link>

        <Link
          href="/admin/tags"
          className="group rounded-[12px] border border-border bg-bg p-5 transition-colors hover:border-control-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-muted">标签体系</span>
            <span className="grid size-8 place-items-center rounded-[8px] bg-surface-2 text-muted transition-colors group-hover:text-heading">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
                <path
                  d="M3.5 10.2V4.5a1 1 0 0 1 1-1h5.7a1 1 0 0 1 .7.3l5.3 5.3a1 1 0 0 1 0 1.4l-5.7 5.7a1 1 0 0 1-1.4 0l-5.3-5.3a1 1 0 0 1-.3-.7Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <circle cx="7.2" cy="7.2" r="1" fill="currentColor" />
              </svg>
            </span>
          </div>
          <p className="mt-3 text-[28px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-heading">
            {counts.tagCount}
          </p>
          <p className="mt-3 text-[12px] text-muted">
            点击进入标签维护与清理 →
          </p>
        </Link>
      </section>

      {/* Main Content 2-Column Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Left Main Column */}
        <div className="space-y-6">
          {/* Recent Updates */}
          <section className="overflow-hidden rounded-[12px] border border-border bg-bg">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h2 className="text-[15.5px] font-semibold text-heading">
                  最近更新文档
                </h2>
                <p className="mt-0.5 text-[12.5px] text-muted">
                  按最后编辑时间倒序展示最近 6 篇内容
                </p>
              </div>
              <Link
                href="/admin/documents"
                className="text-[13px] text-muted transition-colors hover:text-heading"
              >
                查看全部 →
              </Link>
            </div>

            {recentDocs.length === 0 ? (
              <div className="px-5 py-12 text-center text-[13.5px] text-muted">
                还没有文档。点击右上角「新建技术方案」或「写新文章」开始创作。
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recentDocs.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface-2/60"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="shrink-0 rounded-[4px] border border-control-2 bg-surface-2 px-1.5 py-[1px] text-[11px] text-muted">
                          {typeLabel[doc.type]}
                        </span>
                        <Link
                          href={`/admin/documents/${doc.id}`}
                          className="truncate text-[14.5px] font-medium text-heading transition-colors hover:text-accent"
                        >
                          {doc.title}
                        </Link>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
                        <span className="font-mono text-[11.5px]">
                          /{doc.type === "solution" ? "solutions" : "articles"}/{doc.slug}
                        </span>
                        {doc.meta.project && <span>项目：{doc.meta.project}</span>}
                        {doc.meta.phase && <span>阶段：{doc.meta.phase}</span>}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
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

                      <span className="hidden text-[12px] tabular-nums text-muted sm:inline">
                        {formatDate(doc.updatedAt)}
                      </span>

                      <div className="flex items-center gap-2 text-[12.5px]">
                        <Link
                          href={`/admin/documents/${doc.id}`}
                          className="font-medium text-fg transition-colors hover:text-accent"
                        >
                          编辑
                        </Link>
                        {doc.status === "published" && (
                          <Link
                            href={`/${doc.type === "solution" ? "solutions" : "articles"}/${doc.slug}`}
                            className="text-muted transition-colors hover:text-heading"
                          >
                            前台
                          </Link>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Solution Phase Distribution */}
          <section className="rounded-[12px] border border-border bg-bg p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[15.5px] font-semibold text-heading">
                  技术方案生命周期分布
                </h2>
                <p className="mt-0.5 text-[12.5px] text-muted">
                  点击任意阶段即可快速筛选对应技术方案
                </p>
              </div>
              <Link
                href="/admin/documents?type=solution"
                className="text-[13px] text-muted transition-colors hover:text-heading"
              >
                全部方案 →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {phaseDistribution.map((item) => {
                const widthPct =
                  counts.solutionCount > 0
                    ? Math.round((item.count / maxPhaseCount) * 100)
                    : 0;
                const href =
                  item.phase === "未设置"
                    ? "/admin/documents?type=solution"
                    : `/admin/documents?type=solution&phase=${encodeURIComponent(item.phase)}`;

                return (
                  <Link
                    key={item.phase}
                    href={href}
                    className="group block rounded-[8px] px-2 py-1.5 transition-colors hover:bg-surface-2"
                  >
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-fg group-hover:text-heading">
                        {item.phase}
                      </span>
                      <span className="tabular-nums text-muted">
                        {item.count} 篇
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-control-1">
                      <div
                        className={[
                          "h-full rounded-full transition-all",
                          item.phase === "已落地"
                            ? "bg-emerald-500/80"
                            : item.phase === "评审中"
                              ? "bg-accent"
                              : item.phase === "设计稿"
                                ? "bg-amber-500/80"
                                : "bg-muted-strong/60",
                        ].join(" ")}
                        style={{ width: `${item.count > 0 ? Math.max(widthPct, 6) : 0}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Side Column */}
        <div className="space-y-6">
          {/* Drafts Queue */}
          <section className="overflow-hidden rounded-[12px] border border-border bg-bg">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-semibold text-heading">
                  待发布草稿
                </h2>
                {counts.draftCount > 0 && (
                  <span className="rounded-full bg-amber-500/12 px-2 py-0.5 text-[11px] font-medium tabular-nums text-amber-700 dark:text-amber-400">
                    {counts.draftCount}
                  </span>
                )}
              </div>
              <Link
                href="/admin/documents?status=draft"
                className="text-[12.5px] text-muted transition-colors hover:text-heading"
              >
                草稿箱 →
              </Link>
            </div>

            {draftDocs.length === 0 ? (
              <p className="px-5 py-8 text-center text-[13px] text-muted">
                当前没有未发布的草稿。
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {draftDocs.map((doc) => (
                  <li key={doc.id}>
                    <Link
                      href={`/admin/documents/${doc.id}`}
                      className="group flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-surface-2"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-medium text-heading group-hover:text-accent">
                          {doc.title}
                        </span>
                        <span className="mt-0.5 block text-[11.5px] text-muted">
                          {typeLabel[doc.type]} · 更新于 {formatDate(doc.updatedAt)}
                        </span>
                      </span>
                      <span className="shrink-0 text-[12px] text-muted group-hover:text-heading">
                        继续写 →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Popular Tags */}
          <section className="rounded-[12px] border border-border bg-bg p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-heading">热门标签</h2>
              <Link
                href="/admin/tags"
                className="text-[12.5px] text-muted transition-colors hover:text-heading"
              >
                管理标签 →
              </Link>
            </div>

            {topTags.length === 0 ? (
              <p className="mt-4 text-[13px] text-muted">
                还没有标签，可在文档编辑或标签管理页创建。
              </p>
            ) : (
              <div className="mt-3.5 flex flex-wrap gap-2">
                {topTags.map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/admin/documents?tag=${encodeURIComponent(tag.name)}`}
                    className="rounded-full border border-border bg-bg px-3 py-1 text-[12.5px] text-fg transition-colors hover:border-control-3 hover:bg-surface-2 hover:text-heading"
                  >
                    {tag.name}
                    <span className="ml-1.5 text-[11.5px] tabular-nums text-muted">
                      {tag.totalCount}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Quick Operations */}
          <section className="rounded-[12px] border border-border bg-bg p-5">
            <h2 className="text-[15px] font-semibold text-heading">快捷入口</h2>
            <div className="mt-3 grid grid-cols-1 gap-2">
              <Link
                href="/admin/documents/new?type=solution"
                className="flex items-center justify-between rounded-[8px] border border-border bg-surface-2/60 px-3.5 py-2.5 text-[13px] text-fg transition-colors hover:border-control-3 hover:bg-surface-2 hover:text-heading"
              >
                <span>起草一份技术方案</span>
                <span className="text-muted">→</span>
              </Link>
              <Link
                href="/admin/documents/new?type=article"
                className="flex items-center justify-between rounded-[8px] border border-border bg-surface-2/60 px-3.5 py-2.5 text-[13px] text-fg transition-colors hover:border-control-3 hover:bg-surface-2 hover:text-heading"
              >
                <span>发布一篇实践文章</span>
                <span className="text-muted">→</span>
              </Link>
              <Link
                href="/"
                className="flex items-center justify-between rounded-[8px] border border-border bg-surface-2/60 px-3.5 py-2.5 text-[13px] text-fg transition-colors hover:border-control-3 hover:bg-surface-2 hover:text-heading"
              >
                <span>浏览前台文档站点</span>
                <span className="text-muted">↗</span>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
