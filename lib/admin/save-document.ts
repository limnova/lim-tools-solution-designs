import "server-only";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { documents, documentTags, tags, workingCopies } from "@/db/schema";
import { archiveVersions } from "./recovery";
import { logSave } from "./activity";
import { documentAssets } from "@/db/schema";
import { assetKeys } from "./asset-links";
import { slugifyTitle } from "@/lib/slug";
import { buildMeta, type DocumentInput } from "./validation";

export class TagConflict extends Error {}

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

// A manually assigned tag slug must survive a round trip through the editor.
async function replaceTags(
  tx: Transaction,
  documentId: number,
  names: string[],
) {
  await tx.delete(documentTags).where(eq(documentTags.documentId, documentId));
  if (!names.length) return;

  const normalized = names.map((name) => name.toLowerCase());
  const existing = await tx
    .select()
    .from(tags)
    .where(inArray(sql`lower(${tags.name})`, normalized))
    .orderBy(tags.id);
  const ids = new Set<number>();
  const missing = new Map<string, string>();
  for (const name of names) {
    const match =
      existing.find((tag) => tag.name === name) ??
      existing.find((tag) => tag.name.toLowerCase() === name.toLowerCase());
    if (match) ids.add(match.id);
    else {
      const slug = slugifyTitle(name);
      if (missing.has(slug))
        throw new TagConflict("标签路径重复，请先在标签管理中设置不同的路径。");
      missing.set(slug, name);
    }
  }
  if (missing.size) {
    const values = Array.from(missing, ([slug, name]) => ({ slug, name })).sort(
      (a, b) => a.slug.localeCompare(b.slug),
    );
    await tx
      .insert(tags)
      .values(values)
      .onConflictDoNothing({ target: tags.slug });
    const rows = await tx
      .select()
      .from(tags)
      .where(inArray(tags.slug, [...missing.keys()]));
    if (rows.length !== missing.size)
      throw new TagConflict("标签已发生变化，请刷新后重试。");
    for (const tag of rows) {
      if (tag.name.toLowerCase() !== missing.get(tag.slug)?.toLowerCase())
        throw new TagConflict(
          "标签路径已被其他标签占用，请先在标签管理中创建标签。",
        );
      ids.add(tag.id);
    }
  }
  await tx
    .insert(documentTags)
    .values(Array.from(ids, (tagId) => ({ documentId, tagId })));
}

export async function saveDocument(data: DocumentInput, id: number | undefined, token: string, base?: string) {
  const keys = assetKeys(data.content);
  return db.transaction(async (tx) => {
    const previous = id
      ? (
          await tx
            .select()
            .from(documents)
            .where(and(eq(documents.id, id), isNull(documents.deletedAt)))
            .for("update")
        )[0]
      : undefined;
    if (id && !previous) return { error: "文档不存在。" } as const;
    if (previous && previous.updatedAt.toISOString() !== base)
      return { error: "文档已在其他窗口更新。请刷新并从自动保存中恢复修改。" } as const;
    if (data.solutionId !== null) {
      const [solution] = await tx.select({ id: documents.id }).from(documents)
        .where(and(eq(documents.id, data.solutionId), eq(documents.type, "solution"),
          eq(documents.site, data.site), isNull(documents.deletedAt)));
      if (!solution || solution.id === id)
        return { error: "请选择本站其他有效的技术方案，或解除关联。" } as const;
    }
    if (previous) await archiveVersions(tx, [previous]);
    const { type, slug, title, summary, content, status } = data;
    const now = new Date();
    const values = {
      site: data.site,
      solutionId: data.solutionId,
      sortOrder: data.sortOrder,
      type,
      slug,
      title,
      summary,
      content,
      status,
      meta: buildMeta(type, previous?.meta ?? {}, data),
      publishedAt:
        status === "published" ? (previous?.publishedAt ?? now) : null,
      updatedAt: now,
    };
    const [row] = id
      ? await tx
          .update(documents)
          .set(values)
          .where(eq(documents.id, id))
          .returning()
      : await tx
          .insert(documents)
          .values(values)
          .onConflictDoNothing({ target: [documents.site, documents.slug] })
          .returning();
    if (!row) return { error: `目标站点已使用路径「${slug}」。` } as const;
    await replaceTags(tx, row.id, data.tags);
    await tx.delete(documentAssets).where(eq(documentAssets.documentId, row.id));
    if (keys.length) await tx.insert(documentAssets)
      .values(keys.map((assetKey) => ({ documentId: row.id, assetKey })));
    await logSave(tx, row, previous);
    await tx.delete(workingCopies).where(and(
      eq(workingCopies.token, token),
      id ? eq(workingCopies.documentId, id) : isNull(workingCopies.documentId),
    ));
    return { id: row.id } as const;
  });
}
