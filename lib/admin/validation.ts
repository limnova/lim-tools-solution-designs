import { z } from "zod";
import type { DocumentMeta } from "@/db/schema";
import { parseTagNames } from "./tags";
import { SITE_IDS } from "@/lib/sites";

export const slugRule = z
  .string()
  .trim()
  .min(1, "slug 不能为空。")
  .max(160, "slug 太长。")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug 只能包含小写字母、数字和连字符。");

const documentSchema = z.object({
  solutionId: z.coerce.number().int().positive().nullable(),
  sortOrder: z.coerce.number().int().min(1).max(999999).nullable(),
  site: z.enum(SITE_IDS, { error: "请选择有效的发布站点。" }),
  type: z.enum(["solution", "article"]),
  title: z.string().trim().min(1, "标题不能为空。").max(200, "标题太长。"),
  slug: slugRule,
  summary: z.string().trim().max(300, "摘要不能超过 300 字。"),
  content: z.string().trim().min(1, "正文不能为空。"),
  status: z.enum(["draft", "published"]),
  tags: z
    .string()
    .transform(parseTagNames)
    .pipe(
      z
        .array(z.string().max(40, "单个标签不能超过 40 字。"))
        .max(12, "最多添加 12 个标签。"),
    ),
  project: z.string().trim().max(80),
  version: z.string().trim().max(40),
  phase: z.string().trim().max(40),
});

export const tagSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "标签名称不能为空。")
    .max(40, "标签名称不能超过 40 字。"),
  slug: z.string().trim().max(80, "标签 slug 太长。"),
});

export function firstIssue(
  issues: ReadonlyArray<{ message?: string }>,
): string {
  return issues[0]?.message ?? "表单校验失败。";
}

export function parseDocumentForm(formData: FormData) {
  return documentSchema.safeParse({
    solutionId: formData.get("solutionId") || null,
    sortOrder: formData.get("sortOrder") || null,
    site: formData.get("site"),
    type: formData.get("type"),
    title: formData.get("title"),
    slug: formData.get("slug"),
    summary: formData.get("summary") ?? "",
    content: formData.get("content"),
    status: formData.get("status"),
    tags: formData.get("tags") ?? "",
    project: formData.get("project") ?? "",
    version: formData.get("version") ?? "",
    phase: formData.get("phase") ?? "",
  });
}

export function buildMeta(
  type: "solution" | "article",
  previous: DocumentMeta,
  data: { project: string; version: string; phase: string },
): DocumentMeta {
  if (type !== "solution") {
    return {
      ...(previous.author ? { author: previous.author } : {}),
      ...(data.project ? { project: data.project } : {}),
    };
  }

  return {
    ...previous,
    project: data.project || undefined,
    version: data.version || undefined,
    phase: data.phase || undefined,
  };
}

export type DocumentInput = z.infer<typeof documentSchema>;
export const documentIds = z
  .array(z.number().int().positive())
  .min(1)
  .transform((ids) => [...new Set(ids)]);
export const statusSchema = documentSchema.shape.status;

export const workingCopySchema = z.object({
  token: z.uuid(),
  documentId: z.number().int().positive().nullable(),
  fields: z.object({
    solutionId: z.number().int().positive().nullable().optional(),
    sortOrder: z.string().max(16).optional(),
    site: documentSchema.shape.site,
    type: documentSchema.shape.type,
    status: statusSchema,
    title: z.string().max(200),
    slug: z.string().max(200),
    content: z.string(),
    summary: z.string().max(300),
    tags: z.string().max(5000),
    project: z.string().max(80),
    phase: z.string().max(40),
    version: z.string().max(40),
  }),
});
