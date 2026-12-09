"use client";

import { useRef, useState } from "react";
import type { ExtraProps } from "react-markdown";

export function CodeBlock(props: React.ComponentProps<"pre"> & ExtraProps) {
  const { children, node, ...preProps } = props;
  void node;
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  async function copy() {
    const text = ref.current?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="group/code relative">
      <pre ref={ref} {...preProps}>
        {children}
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label="复制代码"
        className="absolute right-2 top-2 rounded-md border border-border bg-bg/90 px-2 py-1 text-[11px] text-muted opacity-0 backdrop-blur transition-opacity hover:text-fg focus-visible:opacity-100 group-hover/code:opacity-100"
      >
        {copied ? "已复制" : "复制"}
      </button>
    </div>
  );
}
