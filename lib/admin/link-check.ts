import { publicDocumentUrl, siteOrigins, type Site } from "@/lib/sites";
import type { DocType } from "@/lib/navigation";
import { markdownLinks } from "./asset-links";

type Target = { site: Site; type: DocType; slug: string };
type Source = Target & { id: number; content: string; title: string };

function internalAddress(raw: string, base: string) {
  try {
    const url = new URL(raw, base);
    if (!Object.values(siteOrigins).includes(url.origin)) return;
    if (!/^\/(solutions|articles|tags)\/[^/]+\/?$/.test(url.pathname)) return;
    return url.origin + url.pathname.replace(/\/$/, "");
  } catch {
    return;
  }
}

export function brokenLinks(sources: Source[], addresses: Set<string>, moves: Map<string, string>) {
  return sources.flatMap((source) => {
    const base = publicDocumentUrl(source);
    const missing = new Set<string>();
    for (const { url } of markdownLinks(source.content)) {
      const address = internalAddress(url, base);
      if (address && !addresses.has(address)) missing.add(address);
    }
    return [...missing].map((address) => ({
      id: source.id, title: source.title, address, replacement: moves.get(address),
    }));
  });
}
