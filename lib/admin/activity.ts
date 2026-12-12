import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { activity, type Document } from "@/db/schema";
import { publicDocumentUrl } from "@/lib/sites";
import { requireAdmin } from "./access";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Action = typeof activity.$inferInsert.action;

export async function logChanges(tx: Transaction, rows: Document[], action: Action) {
  if (rows.length) await tx.insert(activity).values(rows.map((doc) => entry(doc, action)));
}

function entry(doc: Document, action: Action, previousUrl?: string) {
  const { id, site, title, slug, type } = doc;
  return { documentId: id, site, title, slug, type, action, previousUrl };
}

export async function logSave(tx: Transaction, doc: Document, previous?: Document) {
  const changes = [];
  if (!previous) changes.push(entry(doc, "create"));
  if (previous && publicDocumentUrl(previous) !== publicDocumentUrl(doc))
    changes.push(entry(doc, "move", publicDocumentUrl(previous)));
  if (doc.status === "published") changes.push(entry(doc, "publish"));
  else if (previous?.status === "published") changes.push(entry(doc, "withdraw"));
  else if (!changes.length) changes.push(entry(doc, "edit"));
  await tx.insert(activity).values(changes);
}

export async function listActivity(page: number, documentId?: number) {
  await requireAdmin();
  const rows = await db.select().from(activity)
    .where(documentId ? eq(activity.documentId, documentId) : undefined)
    .orderBy(desc(activity.id)).limit(31).offset((page - 1) * 30);
  return { rows: rows.slice(0, 30), more: rows.length > 30 };
}
