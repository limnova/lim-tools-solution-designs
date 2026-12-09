import type { MetadataRoute } from "next";
import { getNavigation } from "@/lib/docs";

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const nav = await getNavigation();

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
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/solutions`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/articles`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/tags`, changeFrequency: "weekly", priority: 0.6 },
    ...documentEntries,
    ...tagEntries,
  ];
}
