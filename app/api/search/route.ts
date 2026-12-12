import { searchDocuments } from "@/lib/docs";
import { requestSite } from "@/lib/request-site";

export async function GET(request: Request) {
  const site = await requestSite();
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (!query) {
    return Response.json({ hits: [] });
  }

  const docs = await searchDocuments(site, query);
  return Response.json({
    hits: docs.map((doc) => ({
      slug: doc.slug,
      type: doc.type,
      title: doc.title,
      summary: doc.summary ?? "",
    })),
  });
}
