"use server";

import { randomUUID } from "node:crypto";
import { and, eq, notExists, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { assets, documentAssets, revisions, workingCopies } from "@/db/schema";
import { requireAdmin, revalidateDocuments } from "@/lib/admin/access";
import { saveDocument } from "@/lib/admin/save-document";
import { firstIssue, parseDocumentForm } from "@/lib/admin/validation";
import { maxFileSize, validUpload } from "@/lib/admin/files";
import { assetPath } from "@/lib/admin/asset-links";

export async function uploadAssetAction(form: FormData) {
  await requireAdmin();
  const file = form.get("asset");
  if (!(file instanceof File) || !file.name || file.name.length > 240 || file.size > maxFileSize)
    return { error: "请选择不超过 4 MB 的附件。" };
  const data = Buffer.from(await file.arrayBuffer());
  if (!validUpload(data, file.type)) return { error: "不支持该文件格式，或文件内容与类型不符。" };
  const [asset] = await db.insert(assets).values({ data, name: file.name, mime: file.type })
    .returning({ key: assets.key, name: assets.name, mime: assets.mime });
  revalidatePath("/admin/library");
  return { asset };
}

export async function deleteAssetAction(rawKey: string) {
  await requireAdmin();
  const key = z.uuid().safeParse(rawKey);
  if (!key.success) return false;
  const path = assetPath(key.data);
  const removed = await db.delete(assets).where(and(
    eq(assets.key, key.data),
    notExists(db.select({ id: documentAssets.documentId }).from(documentAssets)
      .where(eq(documentAssets.assetKey, key.data))),
    notExists(db.select({ id: revisions.id }).from(revisions)
      .where(sql`strpos(${revisions.fields}->>'content', ${path}) > 0`)),
    notExists(db.select({ id: workingCopies.id }).from(workingCopies)
      .where(sql`strpos(${workingCopies.fields}->>'content', ${path}) > 0`)),
  )).returning({ id: assets.id });
  revalidatePath("/admin/library");
  return removed.length === 1;
}

export async function importMarkdownAction(form: FormData) {
  await requireAdmin();
  form.set("status", "draft");
  const parsed = parseDocumentForm(form);
  if (!parsed.success) return { error: firstIssue(parsed.error.issues) };
  if (Buffer.byteLength(parsed.data.content) > 1024 * 1024)
    return { error: "正文不能超过 1 MB。" };
  const result = await saveDocument(parsed.data, undefined, randomUUID()).catch(() => ({
    error: "导入失败，请核对文件内的附件引用和文档路径。",
  }));
  if ("error" in result) return { error: result.error };
  revalidateDocuments();
  redirect("/admin/documents/" + result.id);
}
