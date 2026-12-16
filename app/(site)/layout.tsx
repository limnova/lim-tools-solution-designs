import { Sidebar } from "@/components/site/sidebar";
import { SiteHeader } from "@/components/site/site-header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-[1424px] grid-cols-1 px-5 sm:px-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-12 lg:pt-16 xl:grid-cols-[280px_minmax(0,1048px)]">
        <Sidebar />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
