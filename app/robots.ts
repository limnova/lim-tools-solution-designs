import type { MetadataRoute } from "next";

import { requestSite } from "@/lib/request-site";
import { siteOrigins } from "@/lib/sites";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const baseUrl = siteOrigins[await requestSite()];
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/login", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
