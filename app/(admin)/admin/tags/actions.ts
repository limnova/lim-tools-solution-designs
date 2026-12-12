"use server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { tags } from "@/db/schema";
import { requireAdmin, revalidateDocuments } from "@/lib/admin/access";
import { firstIssue, slugRule, tagSchema } from "@/lib/admin/validation";
import { slugifyTitle } from "@/lib/slug";
export async function createTagAction(
  rawName: string,
  rawSlug: string,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();

  const parsed = tagSchema.safeParse({
    name: rawName,
    slug: rawSlug,
  });

  if (!parsed.success)
    return { ok: false, error: firstIssue(parsed.error.issues) };

  const name = parsed.data.name;
  const resolvedSlug = parsed.data.slug || slugifyTitle(name);
  const slugCheck = slugRule.safeParse(resolvedSlug);
  if (!slugCheck.success)
    return { ok: false, error: firstIssue(slugCheck.error.issues) };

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
