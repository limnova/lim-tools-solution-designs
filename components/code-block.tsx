"use client";

import { Check, Copy, ListOrdered, WrapText, AlertCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { languageLabel } from "@/lib/code-languages";

type CodeBlockProps = React.ComponentProps<"pre"> & {
  "data-language"?: string;
  numbered: boolean;
};

export function CodeBlock({ children, numbered, ...preProps }: CodeBlockProps) {
  const ref = useRef<HTMLPreElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [status, setStatus] = useState<"ready" | "success" | "error">("ready");
  const [wrap, setWrap] = useState(false);
  const [numbers, setNumbers] = useState(numbered);
  const language = languageLabel(preProps["data-language"] || "plaintext");
  const message =
    status === "success"
      ? "已复制"
      : status === "error"
        ? "复制失败，请手动复制"
        : "复制代码";
  const Icon =
    status === "success" ? Check : status === "error" ? AlertCircle : Copy;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    if (!ref.current) return;
    // Read the source text, independent of wrapping, line numbers and styling.
    const text = ref.current.textContent ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setStatus("success");
    } catch {
      setStatus("error");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("ready"), 2000);
  }

  return (
    <div className="code-block" data-wrap={wrap} data-numbers={numbers}>
      <div className="code-card-header">
        <span className="code-card-lang truncate">{language}</span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setNumbers(!numbers)}
            aria-label="显示行号"
            aria-pressed={numbers}
            title={numbers ? "隐藏行号" : "显示行号"}
          >
            <ListOrdered size={16} />
          </button>
          <button
            type="button"
            onClick={() => setWrap(!wrap)}
            aria-label="自动换行"
            aria-pressed={wrap}
            title={wrap ? "取消自动换行" : "自动换行"}
          >
            <WrapText size={16} />
          </button>
          <button
            type="button"
            onClick={copy}
            aria-label="复制代码"
            title={message}
          >
            <Icon size={15} />
          </button>
        </div>
      </div>
      <span role="status" className="code-feedback">
        {status !== "ready" ? message : null}
      </span>
      <pre ref={ref} {...preProps}>
        {children}
      </pre>
    </div>
  );
}
