import "server-only";
import { randomUUID } from "node:crypto";
import { and, desc, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { documents, documentTags, tags, revisions, workingCopies, type Document, type EditorFields } from "@/db/schema";
import { requireAdmin } from "./access";
import type { SearchParams } from "./filters";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

// Called while the affected documents are locked, before changing fields or tags.
export async function archiveVersions(tx: Transaction, rows: Document[]) {
  if (!rows.length) return;
  const links = await tx.select({ id: documentTags.documentId, name: tags.name })
    .from(documentTags).innerJoin(tags, eq(tags.id, documentTags.tagId))
    .where(inArray(documentTags.documentId, rows.map((row) => row.id))).orderBy(tags.name);
  const names = new Map<number, string[]>();
  for (const { id, name } of links) {
    const list = names.get(id) ?? [];
    list.push(name);
    names.set(id, list);
  }
  await tx.insert(revisions).values(rows.map((row) => ({
    documentId: row.id,
    savedAt: row.updatedAt,
    fields: {
      site: row.site, type: row.type, title: row.title, slug: row.slug,
      solutionId: row.solutionId,
      sortOrder: row.sortOrder?.toString() ?? "",
      status: row.status, content: row.content, summary: row.summary,
      tags: names.get(row.id)?.join(", ") ?? "",
      project: row.meta.project ?? "", version: row.meta.version ?? "", phase: row.meta.phase ?? "",
    },
  })));
}

export async function loadEditor(documentId: number | null, params: SearchParams) {
  await requireAdmin();
  const copy = Number(params.copy);
  const version = Number(params.revision);
  const projectName = sql<string>`${documents.meta}->>'project'`;
  const [projects, solutions, history, copies, versions] = await Promise.all([
    db.selectDistinct({ name: projectName, site: documents.site }).from(documents)
      .where(and(isNull(documents.deletedAt), sql`${projectName} <> ''`)),
    db.select({ id: documents.id, title: documents.title, site: documents.site, status: documents.status })
      .from(documents).where(and(eq(documents.type, "solution"), isNull(documents.deletedAt)))
      .orderBy(documents.title),
    documentId ? db.select({
      id: revisions.id, savedAt: revisions.savedAt,
      title: sql<string>`${revisions.fields}->>'title'`,
    }).from(revisions).where(eq(revisions.documentId, documentId)).orderBy(desc(revisions.id)) : [],
    Number.isSafeInteger(copy) && copy > 0 ? db.select().from(workingCopies).where(and(
      eq(workingCopies.id, copy),
      documentId ? eq(workingCopies.documentId, documentId) : isNull(workingCopies.documentId),
    )) : [],
    documentId && Number.isSafeInteger(version) && version > 0
      ? db.select().from(revisions).where(and(eq(revisions.documentId, documentId), eq(revisions.id, version))) : [],
  ]);
  const fields: EditorFields | undefined = copies[0]?.fields ?? versions[0]?.fields;
  return {
    token: copies[0]?.token ?? randomUUID(),
    projects,
    solutions: solutions.filter((solution) => solution.id !== documentId),
    fields,
    history: history.map(({ id, title, savedAt }) => ({ id, title, savedAt: savedAt.toISOString() })),
  };
}

export async function recoveryList() {
  await requireAdmin();
  const [trash, copies] = await Promise.all([
    db.select({ id: documents.id, site: documents.site, title: documents.title, deletedAt: documents.deletedAt })
      .from(documents).where(isNotNull(documents.deletedAt)).orderBy(desc(documents.deletedAt)),
    db.select({
      id: workingCopies.id, documentId: workingCopies.documentId, updatedAt: workingCopies.updatedAt,
      title: sql<string>`${workingCopies.fields}->>'title'`,
      site: sql<Document["site"]>`${workingCopies.fields}->>'site'`,
    }).from(workingCopies).leftJoin(documents, eq(workingCopies.documentId, documents.id))
      .where(isNull(documents.deletedAt)).orderBy(desc(workingCopies.updatedAt)),
  ]);
  return { trash, copies };
}
