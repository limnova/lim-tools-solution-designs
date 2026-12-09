"use client";

import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="max-w-md text-center">
        <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-muted">
          Error
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-fg">
          页面出了点问题
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {error.message || "请稍后重试。如果问题持续，请检查服务端日志。"}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-md bg-fg px-4 py-2 text-[13px] font-medium text-bg transition-opacity hover:opacity-85"
          >
            重试
          </button>
          <Link
            href="/"
            className="rounded-md border border-border px-4 py-2 text-[13px] text-fg transition-colors hover:bg-subtle"
          >
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}
