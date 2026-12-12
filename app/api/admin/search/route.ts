import "server-only";
import { io } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { and, desc, isNull, sql } from "drizzle-orm";

export async function GET(request: Request) {
  await io();
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });
  const query = (new URL(request.url).searchParams.get("q") ?? "")
    .trim()
    .slice(0, 200);
  const rows = await db
    .select({
      id: documents.id,
      site: documents.site,
      slug: documents.slug,
      title: documents.title,
      type: documents.type,
      status: documents.status,
    })
    .from(documents)
    .where(and(
      isNull(documents.deletedAt),
      query
        ? sql`strpos(lower(${documents.title} || ' ' || ${documents.slug}), lower(${query})) > 0`
        : undefined,
    ))
    .orderBy(desc(documents.updatedAt), desc(documents.id))
    .limit(query ? 10 : 6);
  return Response.json(rows, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
