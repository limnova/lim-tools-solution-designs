import Link from "next/link";
import type { Navigation } from "@/lib/navigation";
import type { Site } from "@/lib/sites";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { SearchDialog } from "./search-dialog";

export function SiteHeader({ nav, site }: { nav: Navigation; site: Site }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur lg:pointer-events-none lg:fixed lg:inset-x-0 lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
      <div className="mx-auto grid h-12 w-full max-w-[1424px] grid-cols-[1fr_auto] items-center px-5 sm:px-8 lg:h-16 lg:grid-cols-[240px_minmax(0,1fr)_184px] lg:px-12 xl:grid-cols-[280px_minmax(0,768px)_minmax(200px,1fr)]">
        <div className="flex h-full items-center gap-1.5 lg:pointer-events-auto lg:bg-bg lg:pr-6">
          <MobileNav nav={nav} site={site} />
          <Logo site={site} />
        </div>

        <div className="hidden lg:block" />

        <div className="hidden h-full items-center justify-start lg:pointer-events-auto lg:flex lg:bg-bg lg:pl-7 xl:pl-8">
          <SearchDialog />
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <Link
            href="/search"
            aria-label="搜索"
            className="grid size-8 place-items-center rounded-[8px] text-fg transition-colors hover:bg-control-1"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
