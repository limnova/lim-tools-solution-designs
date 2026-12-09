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
      <div className="mx-auto flex w-full max-w-[1280px] items-start">
        <Sidebar nav={nav} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
