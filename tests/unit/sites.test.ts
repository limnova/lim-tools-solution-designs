import { describe, expect, it } from "vitest";
import { publicDocumentUrl, resolveSite, SITE_IDS, siteOrigins } from "@/lib/sites";

describe("public sites", () => {
  it.each(SITE_IDS)("routes %s links back to the same site", (site) => {
    const url = new URL(publicDocumentUrl({ site, type: "solution", slug: "shared" }));
    expect(url.origin).toBe(siteOrigins[site]);
    expect(url.pathname).toBe("/solutions/shared");
    expect(resolveSite(url.host.toUpperCase())).toBe(site);
    expect(resolveSite(url.hostname + ".:8080")).toBe(site);
  });

  it("rejects missing, ambiguous and lookalike hosts", () => {
    const host = new URL(siteOrigins.company).hostname;
    for (const value of [null, "", host + ".invalid", host + ",localhost", "x." + host])
      expect(resolveSite(value)).toBeUndefined();
  });
});
