"use client";
import {
  Heading2,
  Heading3,
  Bold,
  Italic,
  Code,
  Quote,
  List,
  Table2,
  Link2,
  type LucideIcon,
  Columns2,
  Eye,
  PenLine,
} from "lucide-react";
import { codeLanguages } from "@/lib/code-languages";
import dynamic from "next/dynamic";
import {
  useState,
  useRef,
  useDeferredValue,
  type Dispatch,
  type SetStateAction,
} from "react";
const MarkdownPreview = dynamic(() =>
  import("./markdown-preview").then((m) => m.MarkdownPreview),
);

type EditorMode = "write" | "split" | "preview";

type ToolbarItem = {
  icon: LucideIcon;
  title: string;
  before: string;
  after?: string;
  placeholder?: string;
  block?: boolean;
};

const TOOLBAR_ITEMS: ToolbarItem[] = [
  {
    icon: Heading2,
    title: "二级标题",
    before: "## ",
    placeholder: "章节标题",
    block: true,
  },
  {
    icon: Heading3,
    title: "三级标题",
    before: "### ",
    placeholder: "小节标题",
    block: true,
  },
  {
    icon: Bold,
    title: "加粗",
    before: "**",
    after: "**",
    placeholder: "加粗文字",
  },
  {
    icon: Italic,
    title: "斜体",
    before: "*",
    after: "*",
    placeholder: "斜体文字",
  },
  {
    icon: Code,
    title: "行内代码",
    before: "`",
    after: "`",
    placeholder: "code",
  },
  {
    icon: Quote,
    title: "引用块",
    before: "> ",
    placeholder: "引用内容",
    block: true,
  },
  {
    icon: List,
    title: "无序列表",
    before: "- ",
    placeholder: "列表项",
    block: true,
  },
  {
    icon: Table2,
    title: "插入表格",
    before: "| 列 1 | 列 2 |\n| --- | --- |\n| 内容 | 内容 |",
    block: true,
  },
  {
    icon: Link2,
    title: "插入链接",
    before: "[",
    after: "](https://)",
    placeholder: "链接文字",
  },
];

export function MarkdownEditor({
  content,
  setContent,
}: {
  content: string;
  setContent: Dispatch<SetStateAction<string>>;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [editorMode, setEditorMode] = useState<EditorMode>("write");
  const preview = useDeferredValue(content);
  function insertMarkdown(item: Omit<ToolbarItem, "icon" | "title">) {
    const el = textareaRef.current;
    if (!el) {
      const snippet = `${item.before}${item.placeholder ?? ""}${item.after ?? ""}`;
      setContent((prev) => (prev ? `${prev}\n${snippet}` : snippet));
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end);
    const inner = selected || item.placeholder || "";
    const prefix =
      item.block && start > 0 && content[start - 1] !== "\n" ? "\n" : "";
    const insertion = `${prefix}${item.before}${inner}${item.after ?? ""}`;
    const nextContent =
      content.slice(0, start) + insertion + content.slice(end);

    setContent(nextContent);

    const cursorStart = start + prefix.length + item.before.length;
    const cursorEnd = cursorStart + inner.length;
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  }

  function handleTextareaKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (event.nativeEvent.isComposing) return;
    if ((event.metaKey || event.ctrlKey) && !event.altKey) {
      const key = event.key.toLowerCase();
      const icon = key === "b" ? Bold : key === "i" ? Italic : null;
      const item = TOOLBAR_ITEMS.find((entry) => entry.icon === icon);
      if (item) {
        event.preventDefault();
        insertMarkdown(item);
        return;
      }
    }
    if (event.key === "Tab" && !event.shiftKey) {
      event.preventDefault();
      const el = event.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = `${content.slice(0, start)}  ${content.slice(end)}`;
      setContent(next);
      window.requestAnimationFrame(() => {
        el.setSelectionRange(start + 2, start + 2);
      });
    }
  }

  return (
    <section className="overflow-hidden rounded-[8px] border border-border bg-bg">
      {/* Editor Toolbar & Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-2/60 px-3 py-2">
        <div
          className="bp-tools"
          role="toolbar"
          aria-label="Markdown 格式工具栏"
        >
          {TOOLBAR_ITEMS.map((item) => (
            <button
              key={item.title}
              aria-label={item.title}
              type="button"
              title={
                item.icon === Bold
                  ? "加粗（Ctrl / ⌘ + B）"
                  : item.icon === Italic
                    ? "斜体（Ctrl / ⌘ + I）"
                    : item.title
              }
              disabled={editorMode === "preview"}
              onClick={() => insertMarkdown(item)}
              className="bp-tool"
            >
              <item.icon size={16} strokeWidth={1.8} />
            </button>
          ))}
          <select
            aria-label="插入代码块"
            title="选择代码块语言"
            disabled={editorMode === "preview"}
            value=""
            className="ml-1 h-7 w-[5.25rem] cursor-pointer rounded-md border border-border bg-bg px-1 text-xs text-fg"
            onChange={(event) =>
              insertMarkdown({
                before: "```" + event.target.value + "\n",
                after: "\n```",
                placeholder: "在这里编写代码",
                block: true,
              })
            }
          >
            <option value="" disabled>
              代码块
            </option>
            {Object.entries(codeLanguages).map(([lang, label]) => (
              <option key={lang} value={lang}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div
          className="inline-flex rounded-[7px] border border-border bg-surface-2 p-0.5 text-[12px]"
          role="tablist"
          aria-label="编辑器视图模式"
        >
          {(
            [
              { value: "write", label: "编辑", icon: PenLine },
              { value: "split", label: "分栏", icon: Columns2 },
              { value: "preview", label: "预览", icon: Eye },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={editorMode === tab.value}
              onClick={() => setEditorMode(tab.value)}
              className={[
                "inline-flex items-center gap-1.5 cursor-pointer rounded-[5px] px-2.5 py-1 transition-colors",
                editorMode === tab.value
                  ? "bg-bg font-medium text-accent shadow-2xs"
                  : "text-muted hover:text-fg",
              ].join(" ")}
            >
              <tab.icon size={13} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editor & Preview Body */}
      <div
        className={
          editorMode === "split"
            ? "grid grid-cols-1 divide-y divide-border xl:grid-cols-2 xl:divide-x xl:divide-y-0"
            : ""
        }
      >
        {editorMode !== "preview" && (
          <div className="min-w-0">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              onKeyDown={handleTextareaKeyDown}
              spellCheck={false}
              aria-label="正文（Markdown）"
              placeholder="## 背景&#10;&#10;写下背景、目标、方案设计与关键取舍…"
              className="block min-h-[34rem] w-full resize-y bg-bg px-5 py-4 font-mono text-[13.5px] leading-[1.7] text-fg outline-none placeholder:text-muted"
            />
          </div>
        )}

        {editorMode !== "write" && (
          <div className="min-h-[34rem] min-w-0 overflow-y-auto bg-bg px-6 py-5 scroll-thin">
            <MarkdownPreview content={preview} />
          </div>
        )}
      </div>

      {/* Editor Status Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-2/40 px-4 py-2 text-[11.5px] text-muted">
        <span>支持 GitHub Flavored Markdown（表格、代码围栏、任务列表）</span>
        <span className="tabular-nums">Ctrl / ⌘ + S 保存</span>
      </div>
    </section>
  );
}
