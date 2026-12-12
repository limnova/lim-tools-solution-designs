import { unified } from "unified";
import remarkParse from "remark-parse";
import type { RootContent } from "mdast";
import { z } from "zod";

export function markdownLinks(content: string) {
  const links: { url: string; image: boolean }[] = [];
  const tree = unified().use(remarkParse).parse(content);
  const definitions = new Map(tree.children.flatMap((node) =>
    node.type === "definition" ? [[node.identifier, node.url] as const] : [],
  ));
  function visit(node: RootContent) {
    if (node.type === "link" || node.type === "image")
      links.push({ url: node.url, image: node.type === "image" });
    if (node.type === "imageReference" || node.type === "linkReference") {
      const url = definitions.get(node.identifier);
      if (url) links.push({ url, image: node.type === "imageReference" });
    }
    if ("children" in node) node.children.forEach(visit);
  }
  tree.children.forEach(visit);
  return links;
}

export const assetPath = (key: string) => "/api/assets/" + key;

export function assetKeys(content: string) {
  const keys = new Set<string>();
  for (const { url } of markdownLinks(content)) {
    const key = url.slice(assetPath("").length);
    if (url.startsWith(assetPath("")) && z.uuid().safeParse(key).success)
      keys.add(key.toLowerCase());
  }
  return [...keys];
}

export function insertAsset(asset: { key: string; name: string; mime: string }) {
  const label = asset.name.replace(/[[\]\\\r\n]/g, "_");
  return (asset.mime.startsWith("image/") ? "!" : "") + "[" + label + "](" + assetPath(asset.key) + ")";
}
export function replaceImageSource(content: string, from: string, to: string) {
  const tree = unified().use(remarkParse).parse(content);
  const edits: { start: number; end: number; value: string }[] = [];
  const definitions = new Map(tree.children.flatMap((node) =>
    node.type === "definition" ? [[node.identifier, node.url] as const] : [],
  ));
  function visit(node: RootContent) {
    if (node.type === "image" || node.type === "imageReference") {
      const url = node.type === "image" ? node.url : definitions.get(node.identifier);
      const start = node.position?.start.offset;
      const end = node.position?.end.offset;
      if (url === from && start !== undefined && end !== undefined) {
        const alt = (node.alt ?? "").replace(/[[\]\\]/g, "_");
        edits.push({ start, end, value: "![" + alt + "](" + to + ")" });
      }
    }
    if ("children" in node) node.children.forEach(visit);
  }
  tree.children.forEach(visit);
  for (const edit of edits.reverse())
    content = content.slice(0, edit.start) + edit.value + content.slice(edit.end);
  return content;
}
