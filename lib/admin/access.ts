import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { io, revalidatePath, updateTag } from "next/cache";
import { auth } from "@/auth";
import { DOCS_CACHE_TAG } from "@/lib/docs";

export const requireAdmin = cache(async () => {
  await io();
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  return session.user;
});

export function revalidateDocuments() {
  updateTag(DOCS_CACHE_TAG);
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}
