"use server";

import { and, eq, inArray, ne } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  documentTags,
  documents,
  tags,
  type DocumentMeta,
} from "@/db/schema";
import type { DocumentFormState } from "@/lib/action-state";
import { DOCS_CACHE_TAG } from "@/lib/docs";
import { slugifyTitle } from "@/lib/slug";

const slugRule = z
  .string()
  .trim()
  .min(1, "slug 不能为空。")
  .max(160, "slug 太长。")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "slug 只能包含小写字母、数字和连字符。",
  );

const documentSchema = z.object({
  type: z.enum(["solution", "article"]),
  title: z.string().trim().min(1, "标题不能为空。").max(200, "标题太长。"),
  slug: slugRule,
  summary: z.string().trim().max(300, "摘要不能超过 300 字。"),
  content: z.string().trim().min(1, "正文不能为空。"),
  status: z.enum(["draft", "published"]),
  tags: z.string(),
  project: z.string().trim().max(80),
  version: z.string().trim().max(40),
  phase: z.string().trim().max(40),
});

const tagSchema = z.object({
  name: z.string().trim().min(1, "标签名称不能为空。").max(40, "标签名称不能超过 40 字。"),
  slug: z
    .string()
    .trim()
    .max(80, "标签 slug 太长。"),
});

function firstIssue(
  issues: ReadonlyArray<{ message?: string }>,
): string {
  return issues[0]?.message ?? "表单校验失败。";
}

function parseDocumentForm(formData: FormData) {
  return documentSchema.safeParse({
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

function buildMeta(
  type: "solution" | "article",
  previous: DocumentMeta,
  data: { project: string; version: string; phase: string },
): DocumentMeta {
  if (type !== "solution") {
    return previous.author ? { author: previous.author } : {};
  }

  return {
    ...previous,
    project: data.project || undefined,
    version: data.version || undefined,
    phase: data.phase || undefined,
  };
}

function parseTagNames(raw: string): string[] {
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
    })
    .slice(0, 12);
}

async function resolveTagIds(names: string[]): Promise<number[]> {
  const ids: number[] = [];

  for (const name of names) {
    const slug = slugifyTitle(name);
    const [row] = await db
      .insert(tags)
      .values({ name, slug })
      .onConflictDoUpdate({ target: tags.slug, set: { name } })
      .returning({ id: tags.id });
    ids.push(row.id);
  }

  return ids;
}

async function attachTags(documentId: number, names: string[]) {
  const tagIds = await resolveTagIds(names);

  await db.delete(documentTags).where(eq(documentTags.documentId, documentId));

  if (tagIds.length > 0) {
    await db
      .insert(documentTags)
      .values(tagIds.map((tagId) => ({ documentId, tagId })))
      .onConflictDoNothing();
  }
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
}

function revalidateDocuments() {
  updateTag(DOCS_CACHE_TAG);
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

export async function createDocumentAction(
  _previous: DocumentFormState,
  formData: FormData,
): Promise<DocumentFormState> {
  await requireAdmin();

  const parsed = parseDocumentForm(formData);
  if (!parsed.success) return { error: firstIssue(parsed.error.issues) };
  const data = parsed.data;

  const existing = await db
    .select({ id: documents.id })
    .from(documents)
    .where(eq(documents.slug, data.slug))
    .limit(1);

  if (existing.length > 0) {
    return { error: `slug「${data.slug}」已被使用。` };
  }

  let id: number;

  try {
    const [row] = await db
      .insert(documents)
      .values({
        type: data.type,
        slug: data.slug,
        title: data.title,
        summary: data.summary,
        content: data.content,
        status: data.status,
        meta: buildMeta(data.type, {}, data),
        publishedAt: data.status === "published" ? new Date() : null,
        updatedAt: new Date(),
      })
      .returning({ id: documents.id });
    id = row.id;
  } catch (error) {
    console.error(error);
    return { error: "保存失败，请检查 slug 是否重复。" };
  }

  await attachTags(id, parseTagNames(data.tags));
  revalidateDocuments();
  redirect(`/admin/documents/${id}`);
}

export async function updateDocumentAction(
  _previous: DocumentFormState,
  formData: FormData,
): Promise<DocumentFormState> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { error: "文档参数不正确。" };
  }

  const parsed = parseDocumentForm(formData);
  if (!parsed.success) return { error: firstIssue(parsed.error.issues) };
  const data = parsed.data;

  const [existing] = await db
    .select({
      id: documents.id,
      publishedAt: documents.publishedAt,
      meta: documents.meta,
    })
    .from(documents)
    .where(eq(documents.id, id))
    .limit(1);

  if (!existing) return { error: "文档不存在。" };

  const slugTaken = await db
    .select({ id: documents.id })
    .from(documents)
    .where(and(eq(documents.slug, data.slug), ne(documents.id, id)))
    .limit(1);

  if (slugTaken.length > 0) {
    return { error: `slug「${data.slug}」已被使用。` };
  }

  await db
    .update(documents)
    .set({
      type: data.type,
      slug: data.slug,
      title: data.title,
      summary: data.summary,
      content: data.content,
      status: data.status,
      meta: buildMeta(data.type, existing.meta, data),
      publishedAt:
        data.status === "published"
          ? (existing.publishedAt ?? new Date())
          : null,
      updatedAt: new Date(),
    })
    .where(eq(documents.id, id));

  await attachTags(id, parseTagNames(data.tags));
  revalidateDocuments();
  revalidatePath(`/admin/documents/${id}`);

  return { saved: true };
}

export async function deleteDocumentAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (Number.isSafeInteger(id) && id > 0) {
    await db.delete(documents).where(eq(documents.id, id));
    revalidateDocuments();
  }

  redirect("/admin");
}

export async function toggleDocumentStatusAction(
  id: number,
  nextStatus: "draft" | "published",
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();

  if (!Number.isSafeInteger(id) || id <= 0) {
    return { ok: false, error: "文档参数不正确。" };
  }

  const [existing] = await db
    .select({ id: documents.id, publishedAt: documents.publishedAt })
    .from(documents)
    .where(eq(documents.id, id))
    .limit(1);

  if (!existing) return { ok: false, error: "文档不存在。" };

  await db
    .update(documents)
    .set({
      status: nextStatus,
      publishedAt:
        nextStatus === "published" ? (existing.publishedAt ?? new Date()) : null,
      updatedAt: new Date(),
    })
    .where(eq(documents.id, id));

  revalidateDocuments();
  revalidatePath(`/admin/documents/${id}`);
  return { ok: true };
}

export async function deleteDocumentInlineAction(
  id: number,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();

  if (!Number.isSafeInteger(id) || id <= 0) {
    return { ok: false, error: "文档参数不正确。" };
  }

  await db.delete(documents).where(eq(documents.id, id));
  revalidateDocuments();
  return { ok: true };
}

export async function batchUpdateDocumentsStatusAction(
  rawIds: number[],
  nextStatus: "draft" | "published",
): Promise<{ ok: boolean; count: number; error?: string }> {
  await requireAdmin();

  const ids = rawIds.filter((id) => Number.isSafeInteger(id) && id > 0);
  if (ids.length === 0) {
    return { ok: false, count: 0, error: "请先选择要操作的文档。" };
  }

  const now = new Date();
  if (nextStatus === "draft") {
    await db
      .update(documents)
      .set({ status: "draft", publishedAt: null, updatedAt: now })
      .where(inArray(documents.id, ids));
  } else {
    const existingRows = await db
      .select({ id: documents.id, publishedAt: documents.publishedAt })
      .from(documents)
      .where(inArray(documents.id, ids));

    const needPublishedAt = existingRows
      .filter((row) => row.publishedAt === null)
      .map((row) => row.id);
    const keepPublishedAt = existingRows
      .filter((row) => row.publishedAt !== null)
      .map((row) => row.id);

    if (needPublishedAt.length > 0) {
      await db
        .update(documents)
        .set({ status: "published", publishedAt: now, updatedAt: now })
        .where(inArray(documents.id, needPublishedAt));
    }
    if (keepPublishedAt.length > 0) {
      await db
        .update(documents)
        .set({ status: "published", updatedAt: now })
        .where(inArray(documents.id, keepPublishedAt));
    }
  }

  revalidateDocuments();
  return { ok: true, count: ids.length };
}

export async function batchDeleteDocumentsAction(
  rawIds: number[],
): Promise<{ ok: boolean; count: number; error?: string }> {
  await requireAdmin();

  const ids = rawIds.filter((id) => Number.isSafeInteger(id) && id > 0);
  if (ids.length === 0) {
    return { ok: false, count: 0, error: "请先选择要删除的文档。" };
  }

  await db.delete(documents).where(inArray(documents.id, ids));
  revalidateDocuments();
  return { ok: true, count: ids.length };
}

export async function createTagAction(
  rawName: string,
  rawSlug: string,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();

  const parsed = tagSchema.safeParse({
    name: rawName,
    slug: rawSlug,
  });

  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error.issues) };

  const name = parsed.data.name;
  const resolvedSlug = parsed.data.slug || slugifyTitle(name);
  const slugCheck = slugRule.safeParse(resolvedSlug);
  if (!slugCheck.success) return { ok: false, error: firstIssue(slugCheck.error.issues) };

  const existing = await db
    .select({ id: tags.id })
    .from(tags)
    .where(eq(tags.slug, slugCheck.data))
    .limit(1);

  if (existing.length > 0) {
    return { ok: false, error: `标签 slug「${slugCheck.data}」已存在。` };
  }

  await db.insert(tags).values({ name, slug: slugCheck.data });
  revalidateDocuments();
  return { ok: true };
}

export async function updateTagAction(
  id: number,
  rawName: string,
  rawSlug: string,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();

  if (!Number.isSafeInteger(id) || id <= 0) {
    return { ok: false, error: "标签参数不正确。" };
  }

  const parsed = tagSchema.safeParse({ name: rawName, slug: rawSlug });
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error.issues) };
  }

  const resolvedSlug = parsed.data.slug || slugifyTitle(parsed.data.name);
  const slugCheck = slugRule.safeParse(resolvedSlug);
  if (!slugCheck.success) {
    return { ok: false, error: firstIssue(slugCheck.error.issues) };
  }

  const duplicate = await db
    .select({ id: tags.id })
    .from(tags)
    .where(and(eq(tags.slug, slugCheck.data), ne(tags.id, id)))
    .limit(1);

  if (duplicate.length > 0) {
    return { ok: false, error: `标签 slug「${slugCheck.data}」已被使用。` };
  }

  await db
    .update(tags)
    .set({ name: parsed.data.name, slug: slugCheck.data })
    .where(eq(tags.id, id));

  revalidateDocuments();
  return { ok: true };
}

export async function deleteTagAction(
  id: number,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();

  if (!Number.isSafeInteger(id) || id <= 0) {
    return { ok: false, error: "标签参数不正确。" };
  }

  await db.delete(tags).where(eq(tags.id, id));
  revalidateDocuments();
  return { ok: true };
}
