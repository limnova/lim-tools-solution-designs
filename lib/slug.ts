import { pinyin } from "pinyin-pro";

/**
 * Produces a URL-safe slug. Latin titles are used directly; Chinese titles are
 * transliterated to pinyin so links stay readable instead of percent-encoded.
 */
export function slugifyTitle(title: string): string {
  const latin = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-");

  if (latin.length >= 2) return latin;

  const transliterated = pinyin(title, {
    toneType: "none",
    type: "array",
    nonZh: "consecutive",
  })
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return transliterated || `doc-${Date.now().toString(36)}`;
}
