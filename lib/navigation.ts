export type DocType = "solution" | "article";

export type NavDocument = {
  slug: string;
  title: string;
  type: DocType;
  tag?: string | null;
  summary?: string;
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
