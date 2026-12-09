import { Sidebar } from "@/components/site/sidebar";
import { SiteHeader } from "@/components/site/site-header";
import { getNavigation } from "@/lib/docs";

// The public shell reads the active path and document params at request time.
// Opt out of instant-navigation validation until the data layer is cached.
export const instant = false;

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nav = await getNavigation();

  return (
    <div className="min-h-dvh">
      <SiteHeader nav={nav} />
      <div className="mx-auto grid w-full max-w-[1328px] grid-cols-1 px-5 sm:px-6 lg:grid-cols-[280px_minmax(0,1048px)] lg:px-0">
        <Sidebar nav={nav} />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
