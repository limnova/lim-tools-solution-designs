import Link from "next/link";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/site/doc-layout";
import { DocList } from "@/components/site/doc-list";
import { getNavigation } from "@/lib/docs";
import { requestSite } from "@/lib/request-site";
import type { NavDocument } from "@/lib/navigation";

export const instant = false;
export const metadata = { title: "项目目录", description: "按项目浏览本站的技术方案和文章。" };

export default async function ProjectsPage({
  searchParams,
}: { searchParams: Promise<{ name?: string }> }) {
  const [nav, { name }] = await Promise.all([getNavigation(await requestSite()), searchParams]);
  const grouped = new Map<string, NavDocument[]>();
  for (const doc of [...nav.solutions, ...nav.articles]) {
    if (!doc.project) continue;
    const entries = grouped.get(doc.project) ?? [];
    entries.push(doc);
    grouped.set(doc.project, entries);
  }
  if (name && !grouped.has(name)) notFound();
  const projects = [...grouped].sort(([a], [b]) => a.localeCompare(b, "zh-CN"));

  return (
    <PageContainer>
      <header className="mb-8">
        {name && <Link className="text-sm text-accent" href="/projects">← 项目目录</Link>}
        <h1 className="mt-2 break-words text-[30px] font-semibold text-heading">{name || "项目目录"}</h1>
        {!name && <p className="mt-2 text-sm text-muted">{projects.length} 个项目 · 按项目浏览技术方案和文章</p>}
      </header>
      {!projects.length && <p className="text-sm text-muted">暂无已发布的项目文档。</p>}
      {projects.filter(([project]) => !name || project === name).map(([project, docs]) => (
        <section key={project} className="mb-9">
          {!name && (
            <h2 className="mb-3 flex items-center gap-3 font-medium text-heading">
              <Link className="break-words hover:underline" href={"/projects?name=" + encodeURIComponent(project)}>{project}</Link>
              <span className="shrink-0 text-xs text-muted">{docs.length} 篇</span>
            </h2>
          )}
          <DocList docs={docs} empty="" />
        </section>
      ))}
    </PageContainer>
  );
}
