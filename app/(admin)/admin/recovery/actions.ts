"use server";

import { and, eq, isNotNull, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { documents, workingCopies } from "@/db/schema";
import { requireAdmin, revalidateDocuments } from "@/lib/admin/access";
import { workingCopySchema } from "@/lib/admin/validation";
import { logChanges } from "@/lib/admin/activity";

export async function autosaveAction(input: unknown) {
  await requireAdmin();
  const parsed = workingCopySchema.safeParse(input);
  if (!parsed.success) return false;
  const { token, documentId, fields } = parsed.data;
  const rows = await db.insert(workingCopies).values(parsed.data).onConflictDoUpdate({
    target: workingCopies.token,
    set: { fields, updatedAt: new Date() },
    setWhere: documentId ? eq(workingCopies.documentId, documentId) : isNull(workingCopies.documentId),
  }).returning({ token: workingCopies.token });
  return rows.length === 1 && rows[0].token === token;
}

export async function cleanCopyAction(token: string) {
  await requireAdmin();
  if (!z.uuid().safeParse(token).success) return;
  await db.delete(workingCopies).where(eq(workingCopies.token, token));
}

export async function recoverAction(form: FormData) {
  await requireAdmin();
  const parsed = z.object({
    id: z.coerce.number().int().positive(),
    operation: z.enum(["restore", "purge", "discard"]),
  }).safeParse({ id: form.get("id"), operation: form.get("operation") });
  if (!parsed.success) return;
  const { id, operation } = parsed.data;
  const inTrash = and(eq(documents.id, id), isNotNull(documents.deletedAt));
  if (operation === "discard") {
    await db.delete(workingCopies).where(eq(workingCopies.id, id));
  } else {
    await db.transaction(async (tx) => {
      const rows = operation === "purge"
        ? await tx.delete(documents).where(inTrash).returning()
        : await tx.update(documents).set({
            deletedAt: null, updatedAt: new Date(), status: "draft", publishedAt: null,
          }).where(inTrash).returning();
      await logChanges(tx, rows, operation);
    });
  }
  revalidateDocuments();
}
