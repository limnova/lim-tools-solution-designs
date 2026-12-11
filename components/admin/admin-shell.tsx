"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { logoutAction } from "@/app/(admin)/actions";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import type { AdminShellData } from "@/lib/admin";
import { AdminCommandSearch } from "./admin-command-search";

type NavItem = {
  id: string;
  label: string;
  href: string;
  count?: number;
  highlightDraft?: boolean;
  icon: ReactNode;
  match: (pathname: string, params: URLSearchParams) => boolean;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

function buildNavGroups(counts: AdminShellData["counts"]): NavGroup[] {
  return [
    {
      label: "总览",
      items: [
        {
          id: "dashboard",
          label: "工作台",
          href: "/admin",
          icon: (
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
              <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              <rect x="11" y="3" width="6" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              <rect x="11" y="9" width="6" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          ),
          match: (pathname) => pathname === "/admin",
        },
      ],
    },
    {
      label: "内容管理",
      items: [
        {
          id: "documents",
          label: "全部文档",
          href: "/admin/documents",
          count: counts.totalDocs,
          icon: (
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
              <path
                d="M5 3.5h6.5L15.5 7.5V16.5H5V3.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M11.5 3.5V7.5h4M7.5 10.5h5M7.5 13.5h3.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          ),
          match: (pathname, params) =>
            (pathname === "/admin/documents" &&
              !params.get("type") &&
              !params.get("status")) ||
            pathname.startsWith("/admin/documents/"),
        },
        {
          id: "solutions",
          label: "技术方案",
          href: "/admin/documents?type=solution",
          count: counts.solutionCount,
          icon: (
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
          ),
          match: (pathname, params) =>
            pathname === "/admin/documents" && params.get("type") === "solution",
        },
        {
          id: "articles",
          label: "技术文章",
          href: "/admin/documents?type=article",
          count: counts.articleCount,
          icon: (
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
              <path
                d="M4.5 5.5h11M4.5 9h11M4.5 12.5h7M4.5 16h5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          ),
          match: (pathname, params) =>
            pathname === "/admin/documents" && params.get("type") === "article",
        },
        {
          id: "drafts",
          label: "草稿箱",
          href: "/admin/documents?status=draft",
          count: counts.draftCount,
          highlightDraft: counts.draftCount > 0,
          icon: (
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
              <path
                d="M13.8 3.8 16.2 6.2 7.5 14.9 4 16l1.1-3.5 8.7-8.7Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          ),
          match: (pathname, params) =>
            pathname === "/admin/documents" &&
            !params.get("type") &&
            params.get("status") === "draft",
        },
      ],
    },
    {
      label: "知识组织",
      items: [
        {
          id: "tags",
          label: "标签管理",
          href: "/admin/tags",
          count: counts.tagCount,
          icon: (
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
              <path
                d="M3.5 10.2V4.5a1 1 0 0 1 1-1h5.7a1 1 0 0 1 .7.3l5.3 5.3a1 1 0 0 1 0 1.4l-5.7 5.7a1 1 0 0 1-1.4 0l-5.3-5.3a1 1 0 0 1-.3-.7Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <circle cx="7.2" cy="7.2" r="1" fill="currentColor" />
            </svg>
          ),
          match: (pathname) => pathname === "/admin/tags",
        },
      ],
    },
  ];
}

function getBreadcrumbs(
  pathname: string,
  params: URLSearchParams,
): Array<{ label: string; href?: string }> {
  if (pathname === "/admin") {
    return [{ label: "管理后台", href: "/admin" }, { label: "工作台" }];
  }
  if (pathname === "/admin/documents") {
    const type = params.get("type");
    const status = params.get("status");
    const leaf =
      type === "solution"
        ? "技术方案"
        : type === "article"
          ? "技术文章"
          : status === "draft"
            ? "草稿箱"
            : "全部文档";
    return [
      { label: "管理后台", href: "/admin" },
      { label: "内容管理", href: "/admin/documents" },
      { label: leaf },
    ];
  }
  if (pathname === "/admin/documents/new") {
    return [
      { label: "管理后台", href: "/admin" },
      { label: "内容管理", href: "/admin/documents" },
      { label: "新建文档" },
    ];
  }
  if (pathname.startsWith("/admin/documents/")) {
    return [
      { label: "管理后台", href: "/admin" },
      { label: "内容管理", href: "/admin/documents" },
      { label: "编辑文档" },
    ];
  }
  if (pathname === "/admin/tags") {
    return [
      { label: "管理后台", href: "/admin" },
      { label: "知识组织" },
      { label: "标签管理" },
    ];
  }
  return [{ label: "管理后台", href: "/admin" }];
}

function SidebarNav({
  counts,
  collapsed,
  onNavigate,
}: {
  counts: AdminShellData["counts"];
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const groups = buildNavGroups(counts);

  return (
    <nav className="flex flex-col gap-5 px-3 py-4" aria-label="后台导航">
      {groups.map((group) => (
        <div key={group.label}>
          {!collapsed ? (
            <p className="mb-1.5 px-2 text-[11.5px] font-medium tracking-wide text-muted">
              {group.label}
            </p>
          ) : (
            <div className="mx-2 mb-2 border-t border-border first:hidden" />
          )}

          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = item.match(pathname, searchParams);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "group flex items-center rounded-[8px] text-[13.5px] leading-[22px] transition-colors",
                    collapsed ? "justify-center px-2 py-2" : "gap-2.5 px-2.5 py-1.5",
                    active
                      ? "bg-surface-2 font-medium text-heading outline outline-1 -outline-offset-1 outline-control-2"
                      : "text-fg hover:bg-surface-2/70 hover:text-heading",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "shrink-0 transition-colors",
                      active ? "text-heading" : "text-muted group-hover:text-fg",
                    ].join(" ")}
                  >
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <>
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {typeof item.count === "number" && (
                        <span
                          className={[
                            "shrink-0 rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums",
                            item.highlightDraft
                              ? "bg-amber-500/12 font-medium text-amber-700 dark:text-amber-400"
                              : active
                                ? "bg-bg text-heading"
                                : "text-muted",
                          ].join(" ")}
                        >
                          {item.count}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function Breadcrumbs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const crumbs = getBreadcrumbs(pathname, searchParams);

  return (
    <nav aria-label="面包屑导航" className="flex min-w-0 items-center gap-1.5 text-[13px]">
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return (
          <span key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
            {index > 0 && (
              <span aria-hidden="true" className="text-muted-strong">
                /
              </span>
            )}
            {crumb.href && !isLast ? (
              <Link
                href={crumb.href}
                className="truncate text-muted transition-colors hover:text-heading"
              >
                {crumb.label}
              </Link>
            ) : (
              <span
                className={
                  isLast
                    ? "truncate font-medium text-heading"
                    : "truncate text-muted"
                }
              >
                {crumb.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export function AdminShell({
  userEmail,
  shellData,
  children,
}: {
  userEmail: string;
  shellData: AdminShellData;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const initial = (userEmail.trim()[0] ?? "A").toUpperCase();

  return (
    <div className="flex min-h-dvh bg-surface-1 text-fg">
      {/* Desktop Sidebar */}
      <aside
        className={[
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-bg transition-[width] duration-200 lg:flex",
          collapsed ? "w-[68px]" : "w-[244px]",
        ].join(" ")}
      >
        {/* Brand Header */}
        <div
          className={[
            "flex h-14 shrink-0 items-center border-b border-border",
            collapsed ? "justify-center px-2" : "justify-between px-4",
          ].join(" ")}
        >
          {collapsed ? (
            <Link
              href="/admin"
              aria-label="蓝本管理后台"
              className="grid size-7 place-items-center rounded-[6px] bg-heading text-bg transition-opacity hover:opacity-85"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-3.5">
                <path
                  d="M5 4.5h9.5L19 9v10.5H5V4.5Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 4.5V9h5M8.5 13h7M8.5 16.5h4.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Logo compact />
              <span className="rounded-[5px] border border-control-2 bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted">
                管理后台
              </span>
            </div>
          )}
        </div>

        {/* Quick Create CTA */}
        <div className="shrink-0 px-3 pt-3">
          <Link
            href="/admin/documents/new"
            title={collapsed ? "新建文档" : undefined}
            className={[
              "flex h-9 items-center justify-center gap-2 rounded-[8px] bg-heading text-[13px] font-medium text-bg transition-opacity hover:opacity-88",
              collapsed ? "px-0" : "px-3",
            ].join(" ")}
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4 shrink-0">
              <path
                d="M10 4.5v11M4.5 10h11"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            {!collapsed && <span>新建文档</span>}
          </Link>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto scroll-thin">
          <Suspense fallback={<div className="px-3 py-4 text-[12px] text-muted">加载导航…</div>}>
            <SidebarNav counts={shellData.counts} collapsed={collapsed} />
          </Suspense>
        </div>

        {/* Sidebar Footer */}
        <div className="shrink-0 border-t border-border p-3">
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              title={collapsed ? "访问前台站点" : undefined}
              className={[
                "flex items-center rounded-[8px] text-[13px] text-muted transition-colors hover:bg-surface-2 hover:text-heading",
                collapsed ? "justify-center p-2" : "gap-2.5 px-2.5 py-1.5",
              ].join(" ")}
            >
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4 shrink-0">
                <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M3.8 10h12.4M10 3.5c1.8 1.9 2.7 4.1 2.7 6.5S11.8 14.6 10 16.5C8.2 14.6 7.3 12.4 7.3 10S8.2 5.4 10 3.5Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
              </svg>
              {!collapsed && <span className="truncate">访问前台站点</span>}
            </Link>

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? "展开侧边栏" : "收起侧边栏"}
              className={[
                "flex cursor-pointer items-center rounded-[8px] text-[13px] text-muted transition-colors hover:bg-surface-2 hover:text-heading",
                collapsed ? "justify-center p-2" : "gap-2.5 px-2.5 py-1.5",
              ].join(" ")}
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className={[
                  "size-4 shrink-0 transition-transform",
                  collapsed ? "rotate-180" : "",
                ].join(" ")}
              >
                <rect x="3" y="4" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <path d="M8 4v12" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M13 8.5 11.5 10 13 11.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {!collapsed && <span className="truncate">收起侧边栏</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-bg/92 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Mobile Drawer Trigger */}
            <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <Dialog.Trigger
                aria-label="打开后台菜单"
                className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-[8px] text-fg transition-colors hover:bg-control-1 lg:hidden"
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-[18px]">
                  <path
                    d="M4 7h16M4 12h16M4 17h10"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </Dialog.Trigger>

              <Dialog.Portal>
                <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]" />
                <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-[84%] max-w-[280px] flex-col border-r border-border bg-bg shadow-2xl">
                  <div className="flex h-14 items-center justify-between border-b border-border px-4">
                    <Dialog.Title className="sr-only">管理后台导航</Dialog.Title>
                    <div className="flex items-center gap-2">
                      <Logo compact />
                      <span className="rounded-[5px] border border-control-2 bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted">
                        管理后台
                      </span>
                    </div>
                    <Dialog.Close
                      aria-label="关闭后台菜单"
                      className="grid size-8 cursor-pointer place-items-center rounded-[8px] text-muted transition-colors hover:bg-control-1 hover:text-fg"
                    >
                      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4">
                        <path
                          d="m6 6 12 12M18 6 6 18"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </Dialog.Close>
                  </div>
                  <div className="px-3 pt-3">
                    <Link
                      href="/admin/documents/new"
                      onClick={() => setMobileOpen(false)}
                      className="flex h-9 items-center justify-center gap-2 rounded-[8px] bg-heading px-3 text-[13px] font-medium text-bg transition-opacity hover:opacity-88"
                    >
                      <span>+ 新建文档</span>
                    </Link>
                  </div>
                  <div className="flex-1 overflow-y-auto scroll-thin">
                    <Suspense fallback={null}>
                      <SidebarNav
                        counts={shellData.counts}
                        collapsed={false}
                        onNavigate={() => setMobileOpen(false)}
                      />
                    </Suspense>
                  </div>
                  <div className="border-t border-border p-3">
                    <Link
                      href="/"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-[8px] px-2.5 py-2 text-[13px] text-muted transition-colors hover:bg-surface-2 hover:text-heading"
                    >
                      访问前台站点 →
                    </Link>
                  </div>
                </Dialog.Popup>
              </Dialog.Portal>
            </Dialog.Root>

            <Suspense fallback={<span className="text-[13px] text-muted">管理后台</span>}>
              <Breadcrumbs />
            </Suspense>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <AdminCommandSearch docs={shellData.quickDocs} />

            <ThemeToggle />

            <span aria-hidden="true" className="hidden h-4 w-px bg-border sm:inline-block" />

            <div className="hidden items-center gap-2 sm:flex">
              <span className="grid size-7 place-items-center rounded-full border border-control-2 bg-surface-2 text-[11.5px] font-semibold text-heading">
                {initial}
              </span>
              <span className="max-w-[160px] truncate text-[12.5px] text-muted">
                {userEmail}
              </span>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="h-8 cursor-pointer rounded-[8px] border border-border bg-bg px-2.5 text-[12px] text-muted transition-colors hover:border-control-3 hover:bg-surface-2 hover:text-heading"
              >
                退出
              </button>
            </form>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
