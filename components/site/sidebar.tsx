import { NavTree } from "./nav-tree";

export function Sidebar() {
  return (
    <aside className="sticky top-16 -ml-2 hidden h-[calc(100dvh-4rem)] w-[calc(100%+0.5rem)] shrink-0 overflow-y-auto pb-8 pl-2 pr-6 lg:block scroll-thin">
      <NavTree />
    </aside>
  );
}
