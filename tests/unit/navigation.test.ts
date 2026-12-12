import { describe, expect, it } from "vitest";
import { documentEntry, type Navigation } from "@/lib/navigation";

describe("document entry", () => {
  const nav: Navigation = {
    solutions: [
      { type: "solution", title: "支付", slug: "pay" },
      { type: "solution", title: "搜索", slug: "search" },
    ],
    articles: [{ type: "article", title: "缓存", slug: "cache" }],
    tags: [],
  };
  it("follows the ordering in the document tree", () => {
    expect(documentEntry(nav)).toBe("/solutions/pay");
  });
  it("falls back to an article and then the empty list", () => {
    expect(documentEntry({ ...nav, solutions: [] })).toBe("/articles/cache");
    expect(documentEntry({ ...nav, solutions: [], articles: [] })).toBe(
      "/solutions",
    );
  });
});
