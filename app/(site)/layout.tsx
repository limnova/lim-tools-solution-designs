import type { Metadata } from "next";
import { requestSite } from "@/lib/request-site";
import { siteNames, siteOrigins } from "@/lib/sites";
import { Sidebar } from "@/components/site/sidebar";
import { SiteHeader } from "@/components/site/site-header";
import { getNavigation } from "@/lib/docs";

// The host selects the public site at request time.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const site = await requestSite();
  const title = `蓝本 · ${siteNames[site]}`;
  return {
    metadataBase: new URL(siteOrigins[site]),
    title: { default: title, template: `%s · ${title}` },
  };
}

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await requestSite();
  const nav = await getNavigation(site);

  return (
    <div className="min-h-dvh">
      <SiteHeader nav={nav} site={site} />
      <div className="mx-auto grid w-full max-w-[1424px] grid-cols-1 px-5 sm:px-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-12 lg:pt-16 xl:grid-cols-[280px_minmax(0,1048px)]">
        <Sidebar nav={nav} />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
