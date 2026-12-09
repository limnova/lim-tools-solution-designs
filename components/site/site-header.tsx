import Link from "next/link";
import type { Navigation } from "@/lib/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { SearchDialog } from "./search-dialog";

export function SiteHeader({ nav }: { nav: Navigation }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
      <div className="mx-auto grid h-14 w-full max-w-[1328px] grid-cols-[1fr_auto] items-center px-5 sm:px-6 lg:h-16 lg:grid-cols-[280px_minmax(0,768px)_280px] lg:px-0">
        <div className="flex items-center gap-1.5">
          <MobileNav nav={nav} />
          <Logo />
        </div>

        <div className="hidden lg:block" />

        <div className="hidden justify-start pl-7 lg:flex">
          <SearchDialog />
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <Link
            href="/search"
            aria-label="搜索"
            className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-fg"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
