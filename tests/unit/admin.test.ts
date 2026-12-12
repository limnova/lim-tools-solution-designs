import { describe, expect, it } from "vitest";
import { documentsHref, parseFilters } from "@/lib/admin/filters";
import { parseTagNames } from "@/lib/admin/tags";
import {
  buildMeta,
  documentIds,
  parseDocumentForm,
  statusSchema,
} from "@/lib/admin/validation";

describe("admin filters", () => {
  it("round-trips literal search terms, tags and pagination", () => {
    const query = parseFilters({
      site: "company",
      q: " SQL%_ ",
      tag: "C++ & 中文",
      page: "3",
      size: "20",
      sort: "title_asc",
    });
    expect(
      parseFilters(
        Object.fromEntries(
          new URL(documentsHref(query), "http://localhost").searchParams,
        ),
      ),
    ).toEqual(query);
  });
  it("normalizes phases and rejects invalid or repeated parameters", () => {
    expect(
      parseFilters({
        site: ["personal", "company"],
        type: "article",
        phase: "未设置",
        page: "-1",
        size: "5000",
        status: ["draft", "published"],
      }),
    ).toMatchObject({
      site: "",
      type: "solution",
      phase: "未设置",
      page: 1,
      size: 10,
      status: "",
    });
    expect(documentsHref(parseFilters({}))).toBe("/admin/documents");
  });
});
describe("admin writes", () => {
  it("preserves the first spelling of tags", () =>
    expect(parseTagNames("SQL， sql,  数据库 , ,SQL")).toEqual([
      "SQL",
      "数据库",
    ]));
  it("refuses invalid and duplicate batch inputs safely", () => {
    expect(documentIds.parse([1, 1, 2])).toEqual([1, 2]);
    expect(documentIds.safeParse([1, 0]).success).toBe(false);
    expect(statusSchema.safeParse("hidden").success).toBe(false);
  });
  it("does not silently truncate a long tag list", () => {
    const form = new FormData();
    for (const [key, value] of Object.entries({
      site: "company",
      type: "article",
      title: "示例",
      slug: "example",
      status: "draft",
      content: "content",
      tags: Array.from({ length: 13 }, (_, i) => "tag" + i).join(","),
    }))
      form.set(key, value);
    expect(parseDocumentForm(form).success).toBe(false);
    form.set("tags", "TypeScript");
    expect(parseDocumentForm(form).success).toBe(true);
    form.set("site", "other");
    expect(parseDocumentForm(form).success).toBe(false);
    form.delete("site");
    expect(parseDocumentForm(form).success).toBe(false);
  });
  it("keeps the selected project and author when converting to an article", () => {
    expect(
      buildMeta(
        "article",
        { author: "A", project: "old", version: "v0", phase: "评审中" },
        { project: "X", phase: "草稿", version: "v1" },
      ),
    ).toEqual({ author: "A", project: "X" });
  });
});
