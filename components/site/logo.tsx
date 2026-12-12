import Link from "next/link";
import { siteNames, type Site } from "@/lib/sites";

export function Logo({ site }: { site: Site }) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2 rounded-[6px] text-heading no-underline"
      aria-label={`蓝本 · ${siteNames[site]}`}
    >
      <span className="grid size-6 place-items-center rounded-[6px] bg-heading text-bg transition-opacity group-hover:opacity-85">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="size-3.5"
        >
          <path
            d="M5 4.5h9.5L19 9v10.5H5V4.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M14 4.5V9h5M8.5 13h7M8.5 16.5h4.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex items-baseline gap-2">
        <span className="text-[15px] font-semibold tracking-[-0.01em]">
          蓝本
        </span>
        <span className="border-l border-border pl-2 text-[12px] font-normal text-muted">
          {siteNames[site]}
        </span>
      </span>
    </Link>
  );
}
