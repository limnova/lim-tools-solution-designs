"use client";

import { useRef, useState } from "react";
import type { ExtraProps } from "react-markdown";

export function CodeBlock(props: React.ComponentProps<"pre"> & ExtraProps) {
  const { children, node, ...preProps } = props;
  void node;
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const dataLanguage = (preProps as Record<string, unknown>)[
    "data-language"
  ];
  const language =
    typeof dataLanguage === "string" ? dataLanguage : "code";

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
    <div>
      <div className="code-card-header">
        <span className="lowercase">{language}</span>
        <button
          type="button"
          onClick={copy}
          aria-label="复制代码"
          className="code-copy-button"
        >
          {copied ? (
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-3.5">
              <path
                d="m5 10.5 3.2 3.2L15 6.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-3.5">
              <rect
                x="7"
                y="7"
                width="9"
                height="9"
                rx="1.5"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M5.5 13V5.5a1 1 0 0 1 1-1H13"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>
      <pre ref={ref} {...preProps}>
        {children}
      </pre>
    </div>
  );
}
