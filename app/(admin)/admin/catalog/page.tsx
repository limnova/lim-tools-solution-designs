import Link from "next/link";
import { catalog } from "@/lib/admin/catalog";
import { parseFilters, type SearchParams } from "@/lib/admin/filters";
import { requestSite } from "@/lib/request-site";
import { SITE_IDS, siteNames } from "@/lib/sites";
import { Status, TypeTag } from "@/components/admin/document-badges";

export const instant = false;
export const metadata = { title: "目录与链接", robots: { index: false, follow: false } };

export default async function CatalogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const site = parseFilters(await searchParams).site || await requestSite();
  const { docs, broken, oldLinks } = await catalog(site);
  const groups = new Map<string, typeof docs>();
  for (const doc of docs) {
    const project = doc.meta.project || "";
    const group = groups.get(project) ?? [];
    group.push(doc);
    groups.set(project, group);
  }
  return (
    <div className="space-y-5">
      <div className="bp-title">
        <h1>目录与链接</h1>
        <div className="flex gap-2">
          {SITE_IDS.map((value) => (
            <Link key={value} href={"/admin/catalog?site=" + value}
              className={"bp-button" + (site === value ? " bp-primary" : "")}>{siteNames[value]}</Link>
          ))}
        </div>
      </div>
      <section className="bp-panel">
        <h2>失效引用 · {broken.length}</h2>
        <p className="px-5 py-3 text-sm text-muted">检查站内 Markdown 指向的文章、方案和标签地址。目标未发布也会列出。点击来源文档进行修正。</p>
        {broken.map((link) => (
          <div key={link.id + link.address} className="space-y-1 border-t border-border px-5 py-3">
            <Link className="font-medium text-accent" href={"/admin/documents/" + link.id}>{link.title}</Link>
            <p className="break-all text-sm text-red-600">{link.address}</p>
            {link.replacement && <p className="break-all text-sm">建议改为 {link.replacement}</p>}
          </div>
        ))}
      </section>
      <details className="bp-panel p-5">
        <summary className="cursor-pointer font-medium">已变更的旧地址 · {oldLinks.length}</summary>
        {oldLinks.map(([source, destination]) => (
          <p key={source} className="mt-3 break-all text-sm">{source} → {destination || "暂无公开地址"}</p>
        ))}
      </details>
      <p className="text-sm text-muted">在文档编辑页设置项目和站内排序。前台按内容类型分别排序，数字越小越靠前，空值按发布时间排列。</p>
      {[...groups].map(([project, group]) => (
        <section className="bp-panel" key={project}>
          <h2>{project || "未分配项目"} · {group.length}</h2>
          {group.map((doc) => (
            <Link key={doc.id} href={"/admin/documents/" + doc.id}
              className="flex flex-wrap items-center gap-3 border-t border-border px-5 py-3">
              <span className="w-12 text-sm tabular-nums text-muted">{doc.sortOrder ?? "自动"}</span>
              <TypeTag type={doc.type} />
              <span className="min-w-0 flex-1 truncate font-medium text-heading">{doc.title}</span>
              <Status status={doc.status} />
            </Link>
          ))}
        </section>
      ))}
    </div>
  );
}
