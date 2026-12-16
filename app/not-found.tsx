import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="text-center">
        <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-muted">
          404
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-fg">
          这个页面不存在
        </h1>
        <p className="mt-2 text-sm text-muted">
          请检查链接，或返回文档重新选择。
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-md border border-border px-4 py-2 text-[13px] text-fg transition-colors hover:bg-subtle"
        >
          返回文档
        </Link>
      </div>
    </div>
  );
}
