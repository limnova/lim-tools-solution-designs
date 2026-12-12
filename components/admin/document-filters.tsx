"use client";
import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, RotateCcw, X, LoaderCircle } from "lucide-react";
import {
  documentsHref,
  DOC_TYPES,
  PHASES,
  type Filters,
} from "@/lib/admin/filters";
import type { AdminShellData } from "@/lib/admin/types";
import { SITE_IDS, siteNames } from "@/lib/sites";

export function DocumentFilters({
  filters: f,
  counts: c,
  tags,
}: {
  filters: Filters;
  counts: AdminShellData["counts"];
  tags: string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const search = useRef<HTMLInputElement>(null);
  function apply(patch: Partial<Filters>) {
    startTransition(() =>
      router.replace(
        documentsHref({
          ...f,
          q: search.current?.value.trim() ?? f.q,
          ...patch,
          page: 1,
        }),
        {
          scroll: false,
        },
      ),
    );
  }
  const applied = [
    { key: "site", label: "站点", value: f.site && siteNames[f.site], clear: { site: "" } },
    { key: "q", label: "关键词", value: f.q, clear: { q: "" } },
    {
      key: "type",
      label: "类型",
      value: f.type && DOC_TYPES[f.type],
      clear: { type: "", phase: "" },
    },
    {
      key: "status",
      label: "状态",
      value: f.status && (f.status === "draft" ? "草稿" : "已发布"),
      clear: { status: "" },
    },
    { key: "phase", label: "阶段", value: f.phase, clear: { phase: "" } },
    { key: "tag", label: "标签", value: f.tag, clear: { tag: "" } },
  ] as const;
  const tabs = [
    ["", "全部", c.totalDocs],
    ["solution", "技术方案", c.solutionCount],
    ["article", "技术文章", c.articleCount],
    ["published", "已发布", c.publishedCount],
    ["draft", "草稿箱", c.draftCount],
  ] as const;
  return (
    <section className="bp-panel" aria-busy={pending}>
      <div className="bp-tabs">
        {tabs.map(([key, label, count]) => (
          <button
            key={key}
            type="button"
            aria-pressed={!(f.type && f.status) && (f.type || f.status) === key}
            onClick={() =>
              apply({
                type: key === "solution" || key === "article" ? key : "",
                status: key === "published" || key === "draft" ? key : "",
                phase: "",
              })
            }
          >
            {label} <span>{count}</span>
          </button>
        ))}
      </div>
      <form
        className="bp-filters"
        onSubmit={(event) => {
          event.preventDefault();
          apply({
            q: String(new FormData(event.currentTarget).get("q") ?? "").trim(),
          });
        }}
      >
        <div className="relative">
          <input
            key={f.q}
            ref={search}
            type="search"
            name="q"
            maxLength={200}
            defaultValue={f.q}
            placeholder="标题、路径、摘要、项目或标签"
            aria-label="关键词搜索"
            onChange={(e) => {
              if (!e.target.value && f.q) apply({ q: "" });
            }}
          />
          <button
            aria-label="搜索文档"
            className="absolute top-0 right-0 grid h-full w-9 place-items-center text-muted"
          >
            {pending ? (
              <LoaderCircle size={16} className="animate-spin text-accent" />
            ) : (
              <Search size={16} />
            )}
          </button>
        </div>
        <select
          aria-label="按站点筛选"
          value={f.site}
          onChange={(e) => apply({ site: e.target.value as Filters["site"] })}
        >
          <option value="">全部站点</option>
          {SITE_IDS.map((id) => (
            <option key={id} value={id}>{siteNames[id]}</option>
          ))}
        </select>
        <select
          aria-label="按类型筛选"
          value={f.type}
          onChange={(e) =>
            apply({ type: e.target.value as Filters["type"], phase: "" })
          }
        >
          <option value="">全部类型</option>
          <option value="solution">技术方案</option>
          <option value="article">技术文章</option>
        </select>
        <select
          aria-label="按状态筛选"
          value={f.status}
          onChange={(e) =>
            apply({ status: e.target.value as Filters["status"] })
          }
        >
          <option value="">全部状态</option>
          <option value="published">已发布</option>
          <option value="draft">草稿</option>
        </select>
        <select
          aria-label="按方案阶段筛选"
          value={f.phase}
          onChange={(e) =>
            apply({
              phase: e.target.value,
              type: e.target.value ? "solution" : f.type,
            })
          }
        >
          <option value="">全部阶段</option>
          {Array.from(new Set([...PHASES, f.phase].filter(Boolean))).map(
            (p) => (
              <option key={p}>{p}</option>
            ),
          )}
        </select>
        <select
          aria-label="按标签筛选"
          value={f.tag}
          onChange={(e) => apply({ tag: e.target.value })}
        >
          <option value="">全部标签</option>
          {tags.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <button
          className="bp-button"
          type="reset"
          onClick={() => router.replace("/admin/documents")}
        >
          <RotateCcw size={14} />
          重置
        </button>
      </form>
      {applied.some((item) => item.value) && (
        <div className="bp-applied">
          <span className="text-muted">已筛选</span>
          {applied.map(
            (item) =>
              item.value && (
                <button
                  type="button"
                  key={item.key}
                  aria-label={"移除" + item.label + "筛选"}
                  onClick={() => apply(item.clear)}
                >
                  <span className="truncate" title={item.value}>
                    {item.label} · {item.value}
                  </span>
                  <X size={13} className="shrink-0" />
                </button>
              ),
          )}
        </div>
      )}
    </section>
  );
}
