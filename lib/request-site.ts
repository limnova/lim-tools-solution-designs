import "server-only";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { resolveSite } from "./sites";

// Only the resolved site ID crosses the shared cache boundary.
export async function requestSite() {
  const site = resolveSite((await headers()).get("host"));
  if (!site) notFound();
  return site;
}
