import Link from "next/link";
import type { Navigation } from "@/lib/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { NavTree } from "./nav-tree";

export function Sidebar({ nav }: { nav: Navigation }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-[280px] shrink-0 overflow-y-auto pb-8 pr-6 lg:block scroll-thin">
      <NavTree nav={nav} />

      <div className="mt-10 flex items-center gap-2 px-2">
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
    </aside>
  );
}
