import { expect, it } from "vitest";
import { brokenLinks } from "@/lib/admin/link-check";
import { siteOrigins } from "@/lib/sites";

it("reports unresolved document links with replacements, skipping external links and code", () => {
  const source = {
    id: 1, title: "例", type: "article", site: "personal", slug: "note",
    content: "[old](../solutions/old?a=1#top) [ok](/tags/web/) [other](https://example.org/articles/a) `[sample](/articles/b)`",
  } as const;
  const address = siteOrigins.personal + "/solutions/old";
  const replacement = siteOrigins.company + "/solutions/new";
  const result = brokenLinks([source], new Set([siteOrigins.personal + "/tags/web"]),
    new Map([[address, replacement]]));
  expect(result).toEqual([{ id: 1, title: "例", address, replacement }]);
});
