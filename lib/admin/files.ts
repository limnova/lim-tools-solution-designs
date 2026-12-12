export const maxFileSize = 4 * 1024 * 1024;
export const allowedTypes = {
  "image/png": "png", "image/gif": "gif", "image/jpeg": "jpg", "image/webp": "webp",
  "application/pdf": "pdf", "text/plain": "txt",
};

export function validUpload(bytes: Uint8Array, type: string) {
  if (!bytes.length || bytes.length > maxFileSize) return false;
  const prefix = String.fromCharCode(...bytes.slice(0, 12));
  switch (type) {
    case "image/png": return prefix.startsWith("\x89PNG\r\n\x1a\n");
    case "image/gif": return /^GIF8[79]a/.test(prefix);
    case "image/jpeg": return prefix.startsWith("\xff\xd8\xff");
    case "image/webp": return prefix.startsWith("RIFF") && prefix.endsWith("WEBP");
    case "application/pdf": return prefix.startsWith("%PDF-");
    case "text/plain": return !bytes.includes(0);
    default: return false;
  }
}

export function importTitle(name: string, markdown: string) {
  const heading = markdown.match(/^#\s+(.+?)\s*$/m);
  return (heading?.[1] || name.replace(/\.(md|markdown)$/i, "")).trim();
}
