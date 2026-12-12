export const PHASES = [
  "设计稿",
  "评审中",
  "已落地",
  "已下线",
  "未设置",
] as const;
export const DOC_TYPES = { solution: "技术方案", article: "技术文章" } as const;
export type SearchParams = Record<string, string | string[] | undefined>;

export function parseFilters(params: SearchParams) {
  const text = (key: string) =>
    typeof params[key] === "string" ? params[key].trim() : "";
  const phase = text("phase");
  const type = text("type");
  const site = text("site");
  const status = text("status");
  const sort = text("sort");
  const size = Number(text("size"));
  const page = Number(text("page"));
  return {
    site: site === "personal" || site === "company" ? site : "",
    type: phase
      ? "solution"
      : type === "article" || type === "solution"
        ? type
        : "",
    status: status === "draft" || status === "published" ? status : "",
    tag: text("tag"),
    phase,
    q: text("q").slice(0, 200),
    sort:
      sort === "created_desc" || sort === "title_asc" ? sort : "updated_desc",
    size: [10, 20, 50].includes(size) ? size : 10,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  } as const;
}
export type Filters = ReturnType<typeof parseFilters>;

export function documentsHref(
  filters: Partial<Record<keyof Filters, string | number>>,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (
      !value ||
      (key === "page" && value === 1) ||
      (key === "size" && value === 10) ||
      (key === "sort" && value === "updated_desc")
    )
      continue;
    params.set(key, String(value));
  }
  return "/admin/documents" + (params.size ? "?" + params : "");
}
