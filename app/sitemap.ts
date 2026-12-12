import type { MetadataRoute } from "next";
import { getNavigation } from "@/lib/docs";

import { requestSite } from "@/lib/request-site";
import { siteOrigins } from "@/lib/sites";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await requestSite();
  const baseUrl = siteOrigins[site];
  const nav = await getNavigation(site);

  const documentEntries: MetadataRoute.Sitemap = [
    ...nav.solutions,
    ...nav.articles,
  ].map((doc) => ({
    url: `${baseUrl}/${
      doc.type === "solution" ? "solutions" : "articles"
    }/${doc.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const tagEntries: MetadataRoute.Sitemap = nav.tags.map((tag) => ({
    url: `${baseUrl}/tags/${tag.slug}`,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  return [
    { url: `${baseUrl}/projects`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${baseUrl}/solutions`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/articles`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/tags`, changeFrequency: "weekly", priority: 0.6 },
    ...documentEntries,
    ...tagEntries,
  ];
}
