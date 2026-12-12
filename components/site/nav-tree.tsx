"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Navigation, NavDocument } from "@/lib/navigation";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

const groupLabel =
  "py-[3px] text-[13.5px] leading-[22px] font-normal text-muted";

const itemBase =
  "block -ml-2 rounded-[6px] px-2 py-[3px] text-[14px] leading-6 transition-colors";

const activeItem =
  "bg-surface-2 font-medium text-heading outline outline-1 -outline-offset-1 outline-control-2";

const inactiveItem =
  "text-fg hover:text-heading hover:underline underline-offset-[2px] decoration-1 decoration-heading";

function DocLink({ doc, pathname }: { doc: NavDocument; pathname: string }) {
  const href = `/${doc.type === "solution" ? "solutions" : "articles"}/${doc.slug}`;
  const active = pathname === href;

  return (
    <Link
      href={href}
      title={doc.title}
      aria-current={active ? "page" : undefined}
      className={[itemBase, active ? activeItem : inactiveItem].join(" ")}
    >
      <span className="line-clamp-2 wrap-anywhere">{doc.title}</span>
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
  const active = pathname === href;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={[
        "block py-[3px] text-[13.5px] leading-[22px] font-medium transition-colors hover:underline underline-offset-[2px] decoration-1",
        active
          ? "font-medium text-heading decoration-heading"
          : "text-muted hover:text-heading decoration-muted-strong",
      ].join(" ")}
    >
      {label}
    </Link>
  );
}

export function NavTree({ nav }: { nav: Navigation }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col" aria-label="站点导航">
      <div>
        <SectionLink href="/solutions" label="技术方案" pathname={pathname} />
        <div className="mt-0.5 flex flex-col">
          {nav.solutions.map((doc) => (
            <DocLink key={doc.slug} doc={doc} pathname={pathname} />
          ))}
        </div>
      </div>

      <div className="mt-5">
        <SectionLink href="/articles" label="文章" pathname={pathname} />
        <div className="mt-0.5 flex flex-col">
          {nav.articles.map((doc) => (
            <DocLink key={doc.slug} doc={doc} pathname={pathname} />
          ))}
        </div>
      </div>

      <div className="mt-5">
        <p className={groupLabel}>索引</p>
        <SectionLink href="/projects" label="项目目录" pathname={pathname} />
        <Link
          href="/tags"
          aria-current={isActive(pathname, "/tags") ? "page" : undefined}
          className={[
            itemBase,
            "flex items-center justify-between",
            isActive(pathname, "/tags") ? activeItem : inactiveItem,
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
