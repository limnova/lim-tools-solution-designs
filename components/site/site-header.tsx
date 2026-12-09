import Link from "next/link";
import type { Navigation } from "@/lib/navigation";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { SearchDialog } from "./search-dialog";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { href: "/solutions", label: "技术方案" },
  { href: "/articles", label: "文章" },
  { href: "/tags", label: "标签" },
];

export function SiteHeader({ nav }: { nav: Navigation }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-3 px-4 sm:px-6">
        <MobileNav nav={nav} />
        <Logo />

        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="主导航">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-2.5 py-1.5 text-[13px] text-muted transition-colors hover:bg-subtle hover:text-fg"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <Link
            href="/search"
            aria-label="搜索"
            className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-fg sm:hidden"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </Link>
          <SearchDialog />
          <ThemeToggle />
          <Link
            href="/admin"
            aria-label="写作后台"
            title="写作后台"
            className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-fg"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4">
              <path
                d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path d="m13.5 7.5 3 3" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
