import { expect, it } from "vitest";
import { assetKeys, assetPath, insertAsset, replaceImageSource } from "@/lib/admin/asset-links";
import { importTitle, validUpload } from "@/lib/admin/files";

it("distinguishes image references from code and supports reference-style images", () => {
  const key = crypto.randomUUID();
  const path = assetPath(key);
  const code = "`![sample](" + path + ")`";
  expect(assetKeys(code)).toEqual([]);
  const before = "![Logo][file]\n\n[file]: logo.png\n\n" + code;
  const after = replaceImageSource(before, "logo.png", path);
  expect(after).toContain("![Logo](" + path + ")");
  expect(after).toContain(code);
  expect(assetKeys(after)).toEqual([key]);
  expect(assetKeys(insertAsset({ key, name: "receipt.pdf", mime: "application/pdf" }))).toEqual([key]);
});

it("extracts import titles and rejects spoofed images and active files", () => {
  expect(importTitle("a.md", "# A\n\nBody")).toBe("A");
  expect(importTitle("note.markdown", "Body")).toBe("note");
  const bytes = new TextEncoder().encode("<svg />");
  expect(validUpload(bytes, "image/png")).toBe(false);
  expect(validUpload(bytes, "image/svg+xml")).toBe(false);
});
