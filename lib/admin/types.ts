import type { DocumentMeta } from "@/db/schema";
import type { DocType } from "@/lib/navigation";
import type { Site } from "@/lib/sites";
export type AdminDocumentSummary = AdminQuickDoc & {
  meta: DocumentMeta;
  updatedAt: string;
  tags: string[];
};
export type AdminDocument = {
  solutionId: number | null;
  sortOrder: number | null;
  site: Site;
  id: number;
  type: DocType;
  title: string;
  slug: string;
  summary: string;
  content: string;
  status: "draft" | "published";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  tagNames: string[];
  meta: DocumentMeta;
};

export type AdminTagItem = {
  publishedSites: Site[];
  id: number;
  name: string;
  slug: string;
  totalCount: number;
  publishedCount: number;
  draftCount: number;
};

export type AdminQuickDoc = {
  site: Site;
  id: number;
  title: string;
  slug: string;
  type: DocType;
  status: "draft" | "published";
};

export type AdminShellData = {
  counts: {
    totalDocs: number;
    solutionCount: number;
    articleCount: number;
    publishedCount: number;
    draftCount: number;
    tagCount: number;
  };
};
