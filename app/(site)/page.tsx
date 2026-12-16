import { redirect } from "next/navigation";
import { solutions } from "@/mocks/documents";

export default function Home() {
  redirect(solutions.docs[0].href);
}
