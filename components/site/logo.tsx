import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5 rounded-md text-fg no-underline"
      aria-label="蓝本首页"
    >
      <span className="relative grid size-7 place-items-center rounded-md border border-border bg-panel text-accent transition-colors group-hover:border-accent/50">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="size-4"
        >
          <path
            d="M5 4.5h9.5L19 9v10.5H5V4.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M14 4.5V9h5M8.5 13h7M8.5 16.5h4.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex items-baseline gap-2">
        <span className="text-[15px] font-semibold tracking-tight">蓝本</span>
        {!compact && (
          <span className="hidden text-[11px] font-medium uppercase tracking-[0.16em] text-muted sm:inline">
            Blueprint
          </span>
        )}
      </span>
    </Link>
  );
}
