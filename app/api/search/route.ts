import { searchDocuments } from "@/lib/docs";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (!query) {
    return Response.json({ hits: [] });
  }

  const docs = await searchDocuments(query);
  return Response.json({
    hits: docs.map((doc) => ({
      slug: doc.slug,
      type: doc.type,
      title: doc.title,
      summary: doc.summary ?? "",
    })),
  });
}
