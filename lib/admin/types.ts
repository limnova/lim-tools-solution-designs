import type { DocumentMeta } from "@/db/schema";
import type { DocType } from "@/lib/navigation";
export type AdminDocumentSummary = AdminQuickDoc & {
  meta: DocumentMeta;
  updatedAt: string;
  tags: string[];
};
export type AdminDocument = {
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
  id: number;
  name: string;
  slug: string;
  totalCount: number;
  publishedCount: number;
  draftCount: number;
};

export type AdminQuickDoc = {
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
