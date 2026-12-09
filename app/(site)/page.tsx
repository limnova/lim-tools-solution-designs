import Link from "next/link";
import { DocList } from "@/components/site/doc-list";
import { PageContainer } from "@/components/site/doc-layout";
import { getNavigation } from "@/lib/docs";

export const instant = false;

export default async function HomePage() {
  const nav = await getNavigation();

  return (
    <PageContainer>
      <section className="border-b border-border pb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
          Blueprint
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-fg sm:text-5xl">
          技术方案与文章
        </h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-8 text-muted">
          把方案里的判断、取舍和踩过的坑写下来。给未来的自己看，也给刚好遇到同样问题的人看。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/solutions"
            className="rounded-md bg-fg px-3.5 py-2 text-[13px] font-medium text-bg transition-opacity hover:opacity-85"
          >
            浏览技术方案
          </Link>
          <Link
            href="/articles"
            className="rounded-md border border-border px-3.5 py-2 text-[13px] font-medium text-fg transition-colors hover:bg-subtle"
          >
            读文章
          </Link>
        </div>
      </section>

      <div className="mt-12 grid gap-12 md:grid-cols-2">
        <section>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-fg">技术方案</h2>
            <Link
              href="/solutions"
              className="text-[12px] text-muted transition-colors hover:text-fg"
            >
              全部 →
            </Link>
          </div>
          <DocList docs={nav.solutions} empty="还没有方案。" />
        </section>

        <section>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-fg">文章</h2>
            <Link
              href="/articles"
              className="text-[12px] text-muted transition-colors hover:text-fg"
            >
              全部 →
            </Link>
          </div>
          <DocList docs={nav.articles} empty="还没有文章。" />
        </section>
      </div>

      <section className="mt-14 border-t border-border pt-8">
        <h2 className="text-sm font-semibold text-fg">按标签浏览</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {nav.tags.map((tag) => (
            <span
              key={tag.slug}
              className="rounded-full border border-border px-3 py-1 text-[12.5px] text-muted"
            >
              {tag.name}
              <span className="ml-1.5 tabular-nums text-[11px]">{tag.count}</span>
            </span>
          ))}
        </div>
      </section>
    </PageContainer>
  );
}
