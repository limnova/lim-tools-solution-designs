import { describe, it, expect } from "vitest";
import type { Root } from "mdast";
import { bundledLanguages } from "shiki";
import { remarkCodeFences } from "@/lib/code-fences";
import { codeLanguages } from "@/lib/code-languages";

describe("code fences", () => {
  it("offers only known languages or plaintext in the editor", () => {
    for (const lang of Object.keys(codeLanguages)) {
      if (lang !== "plaintext")
        expect(Object.hasOwn(bundledLanguages, lang), lang).toBe(true);
    }
  });
  it("resolves nested language aliases while preserving metadata and code", () => {
    const sql = {
      type: "code" as const,
      lang: "PostgreSQL",
      meta: 'title="a.sql" {1}',
      value: "SELECT 1;",
    };
    const tree: Root = {
      type: "root",
      children: [{ type: "blockquote", children: [sql] }],
    };
    const expected = { ...sql, lang: "sql" };
    remarkCodeFences()(tree);
    expect(sql).toEqual(expected);
  });
});
