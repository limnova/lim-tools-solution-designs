"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Navigation, NavDocument } from "@/lib/navigation";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function DocLink({
  doc,
  pathname,
}: {
  doc: NavDocument;
  pathname: string;
}) {
  const href = `/${doc.type === "solution" ? "solutions" : "articles"}/${doc.slug}`;
  const active = pathname === href;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={[
        "block truncate rounded-md px-2 py-1.5 text-[13px] leading-5 transition-colors",
        active
          ? "bg-subtle font-medium text-fg"
          : "text-muted hover:bg-subtle/70 hover:text-fg",
      ].join(" ")}
    >
      {doc.title}
    </Link>
  );
}

function SectionLink({
  href,
  label,
  pathname,
}: {
  href: string;
  label: string;
  pathname: string;
}) {
  const active = isActive(pathname, href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={[
        "flex items-center justify-between rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors",
        active ? "bg-subtle text-fg" : "text-fg/90 hover:bg-subtle/70",
      ].join(" ")}
    >
      {label}
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="size-3.5 text-muted"
      >
        <path
          d="m6 4 4 4-4 4"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Link>
  );
}

export function NavTree({ nav }: { nav: Navigation }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-6" aria-label="站点导航">
      <div>
        <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
          概览
        </p>
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className={[
            "block rounded-md px-2 py-1.5 text-[13px] transition-colors",
            pathname === "/"
              ? "bg-subtle font-medium text-fg"
              : "text-muted hover:bg-subtle/70 hover:text-fg",
          ].join(" ")}
        >
          首页
        </Link>
      </div>

      <div>
        <div className="mb-2">
          <SectionLink
            href="/solutions"
            label="技术方案"
            pathname={pathname}
          />
        </div>
        <div className="flex flex-col gap-0.5 border-l border-border pl-2">
          {nav.solutions.map((doc) => (
            <DocLink key={doc.slug} doc={doc} pathname={pathname} />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2">
          <SectionLink href="/articles" label="文章" pathname={pathname} />
        </div>
        <div className="flex flex-col gap-0.5 border-l border-border pl-2">
          {nav.articles.map((doc) => (
            <DocLink key={doc.slug} doc={doc} pathname={pathname} />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
          索引
        </p>
        <Link
          href="/tags"
          aria-current={isActive(pathname, "/tags") ? "page" : undefined}
          className={[
            "flex items-center justify-between rounded-md px-2 py-1.5 text-[13px] transition-colors",
            isActive(pathname, "/tags")
              ? "bg-subtle font-medium text-fg"
              : "text-muted hover:bg-subtle/70 hover:text-fg",
          ].join(" ")}
        >
          标签
          <span className="text-[11px] tabular-nums text-muted">
            {nav.tags.length}
          </span>
        </Link>
      </div>
    </nav>
  );
}
