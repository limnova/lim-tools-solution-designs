import { describe, expect, it } from "vitest";
import { extractHeadings, formatDate, readingTime } from "@/lib/markdown";
import { slugifyTitle } from "@/lib/slug";

describe("extractHeadings", () => {
  it("only returns h2 and h3 headings", () => {
    const markdown = [
      "# 页面标题",
      "## 背景",
      "### 目标",
      "#### 细节",
    ].join("\n\n");

    const headings = extractHeadings(markdown);

    expect(headings.map((heading) => heading.text)).toEqual(["背景", "目标"]);
    expect(headings.map((heading) => heading.level)).toEqual([2, 3]);
  });

  it("ignores heading-like lines inside code fences", () => {
    const markdown = ["## 真实标题", "```md", "## 代码里的标题", "```"].join(
      "\n",
    );

    expect(extractHeadings(markdown).map((heading) => heading.text)).toEqual([
      "真实标题",
    ]);
  });

  it("gives duplicate headings unique ids", () => {
    const headings = extractHeadings("## 背景\n\n## 背景");

    expect(headings).toHaveLength(2);
    expect(headings[0].id).not.toBe(headings[1].id);
  });
});

describe("readingTime", () => {
  it("returns at least one minute", () => {
    expect(readingTime("短文本")).toBe(1);
  });

  it("grows with the amount of Chinese text", () => {
    const long = "测试内容".repeat(2_000);
    expect(readingTime(long)).toBeGreaterThan(1);
  });
});

describe("formatDate", () => {
  it("formats ISO dates and ignores invalid input", () => {
    expect(formatDate("2026-12-01T09:00:00.000Z")).toContain("2026");
    expect(formatDate("not-a-date")).toBe("");
    expect(formatDate(null)).toBe("");
  });
});

describe("slugifyTitle", () => {
  it("slugifies latin titles", () => {
    expect(slugifyTitle("Payment Platform")).toBe("payment-platform");
  });

  it("transliterates Chinese titles to a URL-safe slug", () => {
    const slug = slugifyTitle("支付平台重构");
    expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    expect(slug.length).toBeGreaterThan(0);
  });
});
