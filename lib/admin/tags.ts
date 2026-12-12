export function parseTagNames(raw: string): string[] {
  const seen = new Set<string>();
  return raw
    .split(/[,，]/)
    .map((name) => name.trim())
    .filter(Boolean)
    .filter((name) => {
      const key = name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
