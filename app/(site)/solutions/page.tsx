import { DocList } from "@/components/site/doc-list";
import { solutions } from "@/mocks/documents";

export const metadata = {
  title: solutions.title,
  description: solutions.description,
};

export default function SolutionsPage() {
  return <DocList section={solutions} />;
}
