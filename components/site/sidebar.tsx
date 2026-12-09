import type { Navigation } from "@/lib/navigation";
import { NavTree } from "./nav-tree";

export function Sidebar({ nav }: { nav: Navigation }) {
  return (
    <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-border px-4 py-6 lg:block scroll-thin">
      <NavTree nav={nav} />
      <p className="mt-10 px-2 text-[11px] leading-5 text-muted">
        记录方案的设计取舍，
        <br />
        也收留读完一篇文章后的想法。
      </p>
    </aside>
  );
}
