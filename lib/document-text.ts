const CJK_CHAR_PATTERN = /\p{Script=Han}/gu;
const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const ZH_DATE_FORMATTER = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "UTC",
});

export function readingTime(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/[#>*_~[\]()!-]/g, " ");

  const chinese = (plain.match(CJK_CHAR_PATTERN) ?? []).length;
  const words = plain
    .replace(CJK_CHAR_PATTERN, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.round(chinese / 350 + words / 220));
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "";
  if (typeof value === "string") {
    const match = value.match(DATE_ONLY_PATTERN);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      const utcDate = new Date(Date.UTC(year, month - 1, day));
      if (
        utcDate.getUTCFullYear() !== year ||
        utcDate.getUTCMonth() !== month - 1 ||
        utcDate.getUTCDate() !== day
      ) {
        return "";
      }
      return ZH_DATE_FORMATTER.format(utcDate);
    }
  }
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return ZH_DATE_FORMATTER.format(date);
}
