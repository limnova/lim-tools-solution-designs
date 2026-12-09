import Link from "next/link";
import { DocList } from "@/components/site/doc-list";
import { PageContainer } from "@/components/site/doc-layout";
import { getNavigation } from "@/lib/docs";

export const instant = false;

export default async function HomePage() {
  const nav = await getNavigation();

  return (
    <PageContainer>
      <section>
        <h1 className="text-[34px] font-bold leading-[1.27] tracking-[-0.01em] text-fg">
          技术方案与文章
        </h1>
        <p className="mt-4 max-w-[640px] text-[18px] leading-7 text-muted">
          把方案里的判断、取舍和踩过的坑写下来。给未来的自己看，也给刚好遇到同样问题的人看。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-[14px]">
          <Link
            href="/solutions"
            className="text-accent transition-opacity hover:opacity-80"
          >
            浏览技术方案 →
          </Link>
          <Link
            href="/articles"
            className="text-muted transition-colors hover:text-fg"
          >
            读文章 →
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-[21px] font-bold leading-[1.24] tracking-[-0.01em] text-fg">
          技术方案
        </h2>
        <div className="mt-4">
          <DocList docs={nav.solutions} empty="还没有方案。" />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-[21px] font-bold leading-[1.24] tracking-[-0.01em] text-fg">
          文章
        </h2>
        <div className="mt-4">
          <DocList docs={nav.articles} empty="还没有文章。" />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-[21px] font-bold leading-[1.24] tracking-[-0.01em] text-fg">
          标签
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {nav.tags.map((tag) => (
            <Link
              key={tag.slug}
              href={`/tags/${tag.slug}`}
              className="rounded-full border border-border px-3 py-1 text-[13px] text-muted transition-colors hover:bg-subtle hover:text-fg"
            >
              {tag.name}
              <span className="ml-1.5 text-[12px] tabular-nums">
                {tag.count}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </PageContainer>
  );
}
