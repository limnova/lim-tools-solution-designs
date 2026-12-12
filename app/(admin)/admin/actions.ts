"use server";
import { and, inArray, isNull, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { archiveVersions } from "@/lib/admin/recovery";
import { createHash } from "node:crypto";
import { logChanges } from "@/lib/admin/activity";
import type { BatchReview } from "@/lib/admin/publication";
import type { Document } from "@/db/schema";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { documents } from "@/db/schema";
import type { DocumentFormState } from "@/lib/action-state";
import { requireAdmin, revalidateDocuments } from "@/lib/admin/access";
import {
  parseDocumentForm,
  firstIssue,
  documentIds,
  statusSchema,
} from "@/lib/admin/validation";
import { saveDocument, TagConflict } from "@/lib/admin/save-document";

async function submit(
  formData: FormData,
  id?: number,
): Promise<DocumentFormState> {
  const parsed = parseDocumentForm(formData);
  if (!parsed.success) return { error: firstIssue(parsed.error.issues) };
  if (parsed.data.status === "published" && formData.get("reviewed") !== "yes")
    return { error: "请先完成发布复核。" };
  const token = z.uuid().safeParse(formData.get("token"));
  if (!token.success) return { error: "请刷新编辑器后重试。" };
  const base = String(formData.get("base") ?? "");
  const result = await saveDocument(parsed.data, id, token.data, base).catch((error: unknown) => {
    if (error instanceof TagConflict) return { error: error.message };
    const cause = error instanceof Error ? error.cause : error;
    if (
      cause &&
      typeof cause === "object" &&
      "constraint" in cause &&
      cause.constraint === "documents_site_slug_key"
    )
      return { error: `目标站点已使用路径「${parsed.data.slug}」。` };
    return { error: "保存失败，文档和标签均未更改，请重试。" };
  });
  if ("error" in result) return { error: result.error };
  revalidateDocuments();
  if (!id) redirect(`/admin/documents/${result.id}`);
  return { saved: true };
}

export async function createDocumentAction(
  _: DocumentFormState,
  formData: FormData,
) {
  await requireAdmin();
  return submit(formData);
}
export async function updateDocumentAction(
  _: DocumentFormState,
  formData: FormData,
) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isSafeInteger(id) || id <= 0)
    return { error: "文档参数不正确。" };
  return submit(formData, id);
}
export async function deleteDocumentAction(formData: FormData) {
  await requireAdmin();
  await batchDeleteDocumentsAction([Number(formData.get("id"))]);
  redirect("/admin");
}

const invalid = { ok: false, count: 0, error: "请选择有效的文档和操作。" };
function affected(count: number) {
  if (!count) return { ok: false, count, error: "文档已不存在，请刷新列表。" };
  revalidateDocuments();
  return { ok: true, count, error: undefined };
}

function reviewSignature(rows: Document[]) {
  return createHash("sha256").update(JSON.stringify(rows)).digest("hex");
}

export async function reviewPublicationAction(rawIds: number[]): Promise<BatchReview | null> {
  await requireAdmin();
  const ids = documentIds.safeParse(rawIds);
  if (!ids.success) return null;
  const rows = await db.select().from(documents).where(and(
    inArray(documents.id, ids.data), isNull(documents.deletedAt), ne(documents.status, "published"),
  )).orderBy(documents.id);
  if (!rows.length) return null;
  return {
    items: rows.map(({ id, title, site, slug, type, content, summary }) =>
      ({ id, title, site, slug, type, content, summary })),
    signature: reviewSignature(rows),
  };
}

export async function batchUpdateDocumentsStatusAction(
  rawIds: number[],
  nextStatus: "draft" | "published",
  signature?: string,
) {
  await requireAdmin();
  const ids = documentIds.safeParse(rawIds);
  const status = statusSchema.safeParse(nextStatus);
  if (!ids.success || !status.success) return invalid;
  const rows = await db.transaction(async (tx) => {
    const selected = await tx.select().from(documents)
      .where(and(inArray(documents.id, ids.data), isNull(documents.deletedAt), ne(documents.status, status.data)))
      .orderBy(documents.id).for("update");
    if (status.data === "published" && signature !== reviewSignature(selected)) return null;
    await archiveVersions(tx, selected);
    await logChanges(tx, selected, status.data === "published" ? "publish" : "withdraw");
    return tx.update(documents).set({
      status: status.data,
      publishedAt: status.data === "published" ? sql`now()` : null,
      updatedAt: new Date(),
    }).where(inArray(documents.id, selected.map((row) => row.id)))
      .returning({ id: documents.id });
  });
  if (!rows) return { ...invalid, error: "待发布内容已变化，请重新复核。" };
  if (!rows.length) return { ...invalid, error: "没有可更改状态的文档。" };
  return affected(rows.length);
}

export async function batchDeleteDocumentsAction(rawIds: number[]) {
  await requireAdmin();
  const ids = documentIds.safeParse(rawIds);
  if (!ids.success) return invalid;
  const rows = await db.transaction(async (tx) => {
    const selected = await tx.select().from(documents)
      .where(and(inArray(documents.id, ids.data), isNull(documents.deletedAt)))
      .orderBy(documents.id).for("update");
    await archiveVersions(tx, selected);
    await logChanges(tx, selected, "trash");
    return tx.update(documents)
      .set({ deletedAt: new Date(), status: "draft", publishedAt: null, updatedAt: new Date() })
      .where(inArray(documents.id, selected.map((row) => row.id)))
      .returning({ id: documents.id });
  });
  return affected(rows.length);
}
