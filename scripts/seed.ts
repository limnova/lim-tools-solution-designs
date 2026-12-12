import { loadEnvConfig } from "@next/env";
import { SEED_DOCUMENTS, SEED_TAGS } from "./seed-data";

loadEnvConfig(process.cwd());

async function main() {
  const { eq } = await import("drizzle-orm");
  const { drizzle } = await import("drizzle-orm/node-postgres");
  const { Pool } = await import("pg");
  const schema = await import("../db/schema");
  const { documentTags, documents, tags } = schema;

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 1,
  });
  const db = drizzle({ client: pool, schema });

  const tagIds = new Map<string, number>();

  try {
    for (const tag of SEED_TAGS) {
      const [row] = await db
        .insert(tags)
        .values(tag)
        .onConflictDoUpdate({
          target: tags.slug,
          set: { name: tag.name },
        })
        .returning({ id: tags.id });

      tagIds.set(tag.slug, row.id);
    }

    for (const doc of SEED_DOCUMENTS) {
      const publishedAt = new Date(doc.publishedAt);

      const [row] = await db
        .insert(documents)
        .values({
          site: doc.site,
          type: doc.type,
          slug: doc.slug,
          title: doc.title,
          summary: doc.summary,
          content: doc.content,
          status: "published",
          meta: doc.meta ?? {},
          publishedAt,
          updatedAt: publishedAt,
        })
        .onConflictDoUpdate({
          target: [documents.site, documents.slug],
          set: {
            type: doc.type,
            title: doc.title,
            summary: doc.summary,
            content: doc.content,
            status: "published",
            meta: doc.meta ?? {},
            publishedAt,
            updatedAt: publishedAt,
          },
        })
        .returning({ id: documents.id });

      await db
        .delete(documentTags)
        .where(eq(documentTags.documentId, row.id));

      const links = doc.tags
        .map((slug) => tagIds.get(slug))
        .filter((id): id is number => typeof id === "number")
        .map((tagId) => ({ documentId: row.id, tagId }));

      if (links.length > 0) {
        await db.insert(documentTags).values(links).onConflictDoNothing();
      }

      console.log(`seeded ${doc.site}/${doc.type}/${doc.slug}`);
    }

    console.log(
      `done: ${SEED_DOCUMENTS.length} documents, ${SEED_TAGS.length} tags`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
