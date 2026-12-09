import GithubSlugger from "github-slugger";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import type { Heading, Root, RootContent } from "mdast";

export type TocHeading = {
  id: string;
  text: string;
  level: 2 | 3;
};

function textOf(node: RootContent): string {
  if ("value" in node && typeof node.value === "string") return node.value;
  if ("children" in node && Array.isArray(node.children)) {
    return node.children.map((child) => textOf(child as RootContent)).join("");
  }
  return "";
}

function collectHeadings(
  node: RootContent,
  slugger: GithubSlugger,
  headings: TocHeading[],
) {
  if (node.type === "heading") {
    const heading = node as Heading;
    const text = textOf(heading).trim();
    const id = slugger.slug(text);
    if (heading.depth === 2 || heading.depth === 3) {
      headings.push({ id, text, level: heading.depth });
    }
    return;
  }

  if ("children" in node && Array.isArray(node.children)) {
    for (const child of node.children) {
      collectHeadings(child as RootContent, slugger, headings);
    }
  }
}

export function extractHeadings(markdown: string): TocHeading[] {
  const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .parse(markdown) as Root;

  const slugger = new GithubSlugger();
  const headings: TocHeading[] = [];

  for (const node of tree.children) {
    collectHeadings(node, slugger, headings);
  }

  return headings;
}

export function readingTime(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/[#>*_~[\]()!-]/g, " ");

  const chinese = (plain.match(/[一-鿿]/g) ?? []).length;
  const words = plain
    .replace(/[一-鿿]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.round(chinese / 350 + words / 220));
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
