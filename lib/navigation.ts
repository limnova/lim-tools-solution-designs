export type DocType = "solution" | "article";

export type NavDocument = {
  slug: string;
  title: string;
  type: DocType;
  tag?: string | null;
  summary?: string;
  project?: string;
};

export type NavTag = {
  slug: string;
  name: string;
  count: number;
};

export type Navigation = {
  solutions: NavDocument[];
  articles: NavDocument[];
  tags: NavTag[];
};

export function documentEntry({ solutions, articles }: Navigation) {
  if (solutions[0]) return `/solutions/${solutions[0].slug}`;
  if (articles[0]) return `/articles/${articles[0].slug}`;
  return "/solutions";
}
