import { DocList } from "@/components/site/doc-list";
import { articles } from "@/mocks/documents";

export const metadata = {
  title: articles.title,
  description: articles.description,
};

export default function ArticlesPage() {
  return <DocList section={articles} />;
}
