"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Navigation, NavDocument } from "@/lib/navigation";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const groupLabel =
  "px-2 py-[3px] text-[14px] leading-6 text-muted";

const itemBase =
  "block rounded-md px-2 py-[3px] text-[14px] leading-6 transition-colors hover:bg-subtle";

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
        itemBase,
        active ? "bg-subtle text-fg" : "text-fg",
      ].join(" ")}
    >
      <span className="block truncate">{doc.title}</span>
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
        "block rounded-md px-2 py-[3px] text-[14px] leading-6 transition-colors hover:text-fg",
        active ? "text-fg" : "text-muted",
      ].join(" ")}
    >
      {label}
    </Link>
  );
}

export function NavTree({ nav }: { nav: Navigation }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col pt-2" aria-label="站点导航">
      <p className={groupLabel}>概览</p>
      <Link
        href="/"
        aria-current={pathname === "/" ? "page" : undefined}
        className={[
          itemBase,
          pathname === "/" ? "bg-subtle text-fg" : "text-fg",
        ].join(" ")}
      >
        首页
      </Link>

      <div className="mt-5">
        <SectionLink
          href="/solutions"
          label="技术方案"
          pathname={pathname}
        />
        <div className="mt-1 flex flex-col">
          {nav.solutions.map((doc) => (
            <DocLink key={doc.slug} doc={doc} pathname={pathname} />
          ))}
        </div>
      </div>

      <div className="mt-5">
        <SectionLink href="/articles" label="文章" pathname={pathname} />
        <div className="mt-1 flex flex-col">
          {nav.articles.map((doc) => (
            <DocLink key={doc.slug} doc={doc} pathname={pathname} />
          ))}
        </div>
      </div>

      <div className="mt-5">
        <p className={groupLabel}>索引</p>
        <Link
          href="/tags"
          aria-current={isActive(pathname, "/tags") ? "page" : undefined}
          className={[
            itemBase,
            "flex items-center justify-between",
            isActive(pathname, "/tags") ? "bg-subtle text-fg" : "text-fg",
          ].join(" ")}
        >
          <span>标签</span>
          <span className="text-[12px] tabular-nums text-muted">
            {nav.tags.length}
          </span>
        </Link>
      </div>
    </nav>
  );
}
