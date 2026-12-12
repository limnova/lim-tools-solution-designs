import type { ReactNode } from "react";
import { MobileToc, Toc, type TocHeading } from "./toc";

export function DocLayout({
  headings,
  children,
}: {
  headings: TocHeading[];
  children: ReactNode;
}) {
  return (
    <div
      id="top"
      className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_184px] xl:grid-cols-[minmax(0,768px)_minmax(200px,1fr)]"
    >
      <article className="min-w-0 max-w-[736px] pb-20 pt-6 lg:pt-0">
        <MobileToc headings={headings} />
        {children}
      </article>
      <div className="hidden lg:block lg:pl-7 xl:pl-8">
        <Toc headings={headings} />
      </div>
    </div>
  );
}

export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <div className="w-full max-w-[736px] pb-20 pt-6 lg:pt-0">{children}</div>
  );
}
