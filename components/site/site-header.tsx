import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { SearchDialog } from "./search-dialog";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur lg:pointer-events-none lg:fixed lg:inset-x-0 lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
      <div className="mx-auto grid h-12 w-full max-w-[1424px] grid-cols-[1fr_auto] items-center px-5 sm:px-8 lg:h-16 lg:grid-cols-[240px_minmax(0,1fr)_184px] lg:px-12 xl:grid-cols-[280px_minmax(0,768px)_minmax(200px,1fr)]">
        <div className="flex h-full items-center gap-1.5 lg:pointer-events-auto lg:bg-bg lg:pr-6">
          <MobileNav />
          <Logo />
        </div>
        <div className="hidden lg:block" />
        <div className="flex h-full items-center lg:pointer-events-auto lg:bg-bg lg:pl-7 xl:pl-8">
          <SearchDialog />
        </div>
      </div>
    </header>
  );
}
