import { redirect } from "next/navigation";
import { getNavigation } from "@/lib/docs";
import { documentEntry } from "@/lib/navigation";

export const instant = false;

export default async function DocumentEntry() {
  redirect(documentEntry(await getNavigation()));
}
