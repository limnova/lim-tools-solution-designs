"use client";
import { SITE_IDS, siteNames, siteOrigins } from "@/lib/sites";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  LayoutDashboard,
  Files,
  Layers,
  FileText,
  FilePenLine,
  History,
  ScrollText,
  Paperclip,
  FolderTree,
  Tags,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ExternalLink,
  LogOut,
  Plus,
} from "lucide-react";
import { logoutAction } from "@/app/(admin)/actions";
import type { AdminShellData } from "@/lib/admin/types";
import { AdminCommandSearch } from "./admin-command-search";

const sections = [
  {
    title: "概览",
    links: [{ label: "工作台", href: "/admin", icon: LayoutDashboard }],
  },
  {
    title: "内容管理",
    links: [
      {
        label: "全部文档",
        href: "/admin/documents",
        icon: Files,
        count: "totalDocs",
      },
      {
        label: "技术方案",
        href: "/admin/documents?type=solution",
        icon: Layers,
        count: "solutionCount",
      },
      {
        label: "技术文章",
        href: "/admin/documents?type=article",
        icon: FileText,
        count: "articleCount",
      },
      {
        label: "草稿箱",
        href: "/admin/documents?status=draft",
        icon: FilePenLine,
        count: "draftCount",
      },
      { label: "恢复中心", href: "/admin/recovery", icon: History },
      { label: "操作记录", href: "/admin/activity", icon: ScrollText },
      { label: "导入与附件", href: "/admin/library", icon: Paperclip },
      { label: "目录与链接", href: "/admin/catalog", icon: FolderTree },
    ],
  },
  {
    title: "分类管理",
    links: [
      { label: "标签管理", href: "/admin/tags", icon: Tags, count: "tagCount" },
    ],
  },
] as const;

function useSection() {
  const path = usePathname(),
    params = useSearchParams();
  if (path.startsWith("/admin/documents/"))
    return {
      href: "/admin/documents",
      label: path.endsWith("/new") ? "新建文档" : "编辑文档",
    };
  const group = sections[1].links;
  if (path === "/admin/recovery") return group[4];
  if (path === "/admin/activity") return group[5];
  if (path === "/admin/library") return group[6];
  if (path === "/admin/catalog") return group[7];
  if (path === "/admin/documents") {
    if (params.get("type") === "solution") return group[1];
    if (params.get("type") === "article") return group[2];
    return params.get("status") === "draft" ? group[3] : group[0];
  }
  return path === "/admin/tags" ? sections[2].links[0] : sections[0].links[0];
}
function Crumbs() {
  const current = useSection();
  return (
    <nav
      aria-label="面包屑导航"
      className="flex min-w-0 items-center gap-3 whitespace-nowrap text-muted"
    >
      <Link className="hidden sm:block" href="/admin">
        管理后台
      </Link>
      <span className="hidden sm:block">/</span>
      <span className="text-heading">{current.label}</span>
    </nav>
  );
}
function Sidebar({
  counts,
  close,
  compact = false,
}: {
  counts: AdminShellData["counts"];
  close?: () => void;
  compact?: boolean;
}) {
  const current = useSection();
  return (
    <div className="bp-sidebar" data-compact={compact}>
      <div className="bp-brand">
        <Link href="/admin" onClick={close} aria-label="蓝本管理后台">
          <svg width="33" height="34" viewBox="0 0 34 34" aria-hidden="true">
            <path fill="#4096ff" d="M2 7 16 2v26L2 33z" />
            <path fill="#1677ff" d="m18 2 14 5v26l-14-5z" />
            <path fill="#9be1ff" d="M6 10 16 6v4L6 14zm0 7 10-4v4L6 21z" />
            <path fill="white" d="m18 6 10 4v4l-10-4zm0 7 10 4v4l-10-4z" />
          </svg>
          {!compact && (
            <>
              蓝本 <span>Blueprint</span>
            </>
          )}
        </Link>
        {close && (
          <button onClick={close} aria-label="关闭后台菜单">
            <X size={18} />
          </button>
        )}
      </div>
      <Link
        className="bp-button bp-primary"
        href="/admin/documents/new"
        onClick={close}
        title="新建文档"
      >
        <Plus size={17} />
        {!compact && "新建文档"}
      </Link>
      <nav aria-label="管理后台导航">
        {sections.map((section) => (
          <div key={section.title}>
            {!compact && <p>{section.title}</p>}
            {section.links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                title={item.label}
                aria-label={item.label}
                aria-current={current.href === item.href ? "page" : undefined}
              >
                <item.icon size={17} />
                {!compact && (
                  <>
                    {item.label}
                    {"count" in item && <span>{counts[item.count]}</span>}
                  </>
                )}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      {SITE_IDS.map((site) => (
        <Link
          key={site}
          className="bp-site"
          title={`访问${siteNames[site]}`}
          href={siteOrigins[site]}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink size={16} />
          {!compact && `访问${siteNames[site]}`}
        </Link>
      ))}
    </div>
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
  const [compact, setCompact] = useState(false),
    [open, setOpen] = useState(false);
  return (
    <div className="bp-admin flex min-h-dvh">
      <aside
        className="sticky top-0 hidden h-dvh w-[222px] shrink-0 lg:block"
        data-compact={compact}
      >
        <Suspense>
          <Sidebar counts={shellData.counts} compact={compact} />
        </Suspense>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="bp-header">
          <button
            type="button"
            className="hidden lg:block"
            aria-label={compact ? "展开侧边栏" : "收起侧边栏"}
            onClick={() => setCompact(!compact)}
          >
            {compact ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger className="lg:hidden" aria-label="打开后台菜单">
              <Menu size={20} />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
              <Dialog.Popup className="bp-admin fixed inset-y-0 left-0 z-50">
                <Dialog.Title className="sr-only">管理后台菜单</Dialog.Title>
                <Suspense>
                  <Sidebar
                    counts={shellData.counts}
                    close={() => setOpen(false)}
                  />
                </Suspense>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
          <Suspense>
            <Crumbs />
          </Suspense>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <AdminCommandSearch />
            <span className="hidden h-5 w-px bg-border sm:block" />
            <span className="bp-avatar" title={userEmail}>
              {userEmail[0]?.toUpperCase()}
            </span>
            <span className="hidden max-w-40 truncate text-[13px] md:inline">
              {userEmail}
            </span>
            <form action={logoutAction}>
              <button
                title="退出"
                aria-label="退出"
                className="flex items-center text-muted hover:text-accent"
              >
                <LogOut size={17} />
              </button>
            </form>
          </div>
        </header>
        <main className="mx-auto max-w-[1600px] p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
