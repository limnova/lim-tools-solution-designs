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
    <div className="mx-auto w-full max-w-[1240px] px-4 py-10 sm:px-6 lg:px-10">
      <MobileToc headings={headings} />
      <div className="grid grid-cols-1 gap-12 xl:grid-cols-[minmax(0,760px)_220px] xl:justify-between">
        <article className="min-w-0 max-w-[760px]">{children}</article>
        <div className="hidden xl:block">
          <Toc headings={headings} />
        </div>
      </div>
    </div>
  );
}

export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 py-12 sm:px-6 lg:px-10">
      {children}
    </div>
  );
}
