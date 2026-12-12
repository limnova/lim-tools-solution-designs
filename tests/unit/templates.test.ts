import { it, expect } from "vitest";
import { appendRequirement } from "@/lib/admin/templates";

it("inserts a requirements outline after any existing work", () => {
  const text = appendRequirement("我的分析");
  expect(text.startsWith("我的分析\n\n")).toBe(true);
  for (const heading of ["需求背景", "目标", "需求范围", "验收条件"])
    expect(text).toContain("## " + heading);
});
