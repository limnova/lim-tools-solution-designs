"use client";

import { useState, useTransition } from "react";
import { Download } from "lucide-react";
import { deleteAssetAction, importMarkdownAction } from "@/app/(admin)/admin/library/actions";
import { assetPath, insertAsset, markdownLinks, replaceImageSource } from "@/lib/admin/asset-links";
import { importTitle } from "@/lib/admin/files";
import { SITE_IDS, siteNames, type Site } from "@/lib/sites";
import { slugifyTitle } from "@/lib/slug";
import { AssetUpload, type Asset } from "./asset-upload";
import { DeleteConfirm } from "./delete-confirm";

type FileInfo = Asset & { size: number; references: number };

export function Library({ initialSite, files, paths }: {
  initialSite: Site; files: FileInfo[]; paths: { site: Site; slug: string }[];
}) {
  const [site, setSite] = useState(initialSite);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="space-y-5">
      <div className="bp-title">
        <h1>导入与附件</h1>
        <div className="flex flex-wrap gap-2">
          <select className="bp-select" aria-label="导入导出站点" value={site}
            onChange={(event) => setSite(event.target.value as Site)}>
            {SITE_IDS.map((id) => <option key={id} value={id}>{siteNames[id]}</option>)}
          </select>
          <a className="bp-button" href={"/api/admin/export?site=" + site} download>
            <Download size={15} />导出{siteNames[site]} ZIP
          </a>
        </div>
      </div>
      <p className="text-sm text-muted">导出包含所选站点的已发布文档、草稿、引用附件和元数据。请妥善保管。</p>
      <MarkdownImport site={site} paths={paths} />
      <section className="bp-panel">
        <h2>附件库 · {files.length}<AssetUpload onUpload={() => setMessage("上传成功，可复制引用。")} /></h2>
        <p className="px-5 pt-4 text-xs text-muted">两站共用。支持 PNG、JPEG、GIF、WebP、PDF 和 TXT，每个文件不超过 4 MB。访客只能读取本站已发布正文引用的附件。</p>
        {message && <p role="status" className="bp-message">{message}</p>}
        {!files.length && <p className="bp-empty">暂无附件</p>}
        {files.map((file) => (
          <div className="flex flex-wrap items-center gap-4 border-b border-border p-5" key={file.key}>
            <div className="min-w-0 flex-1 basis-48">
              <a href={assetPath(file.key)} target="_blank" rel="noreferrer" className="block truncate font-medium text-accent">{file.name}</a>
              <small className="text-muted">{Math.ceil(file.size / 1024)} KB · {file.references} 篇引用（含回收站）</small>
            </div>
            <button type="button" className="bp-button" onClick={async () => {
              try {
                await navigator.clipboard.writeText(insertAsset(file));
                setMessage("已复制 Markdown 引用。");
              } catch { setMessage("请复制以下内容 " + insertAsset(file)); }
            }}>复制引用</button>
            <DeleteConfirm label="删除" title="永久删除附件？" disabled={pending || file.references > 0}
              onConfirm={() => start(async () => {
                const removed = await deleteAssetAction(file.key);
                setMessage(removed ? "已删除附件。" : "文档、历史版本或工作副本仍引用此附件。");
              })}>
              删除「{file.name}」后无法恢复。
            </DeleteConfirm>
          </div>
        ))}
      </section>
    </div>
  );
}

function MarkdownImport({ site, paths }: { site: Site; paths: { site: Site; slug: string }[] }) {
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const duplicate = paths.some((item) => item.site === site && item.slug === slug);
  const images = [...new Set(markdownLinks(content).filter((item) => item.image).map((item) => item.url))];
  const input = "bp-select mt-1 block w-full";
  return (
    <section className="bp-panel">
      <h2>导入 Markdown · {siteNames[site]}</h2>
      <form className="space-y-4 p-5" onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        start(async () => {
          const result = await importMarkdownAction(form);
          setError(result.error ?? "未能导入。");
        });
      }}>
        <input type="hidden" name="site" value={site} />
        <input type="hidden" name="content" value={content} />
        <input type="file" aria-label="选择 Markdown 文件" accept=".md,.markdown" className="w-full text-sm file:mr-3 file:rounded-md file:bg-control-1 file:p-2"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            setError("");
            setContent("");
            if (!/\.(md|markdown)$/i.test(file.name) || file.size > 1024 * 1024)
              return setError("请选择 1 MB 以内的 Markdown 文件。");
            try {
              const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
              if (!text.trim()) return setError("文件没有正文。");
              const name = importTitle(file.name, text);
              setTitle(name);
              setSlug(slugifyTitle(name).slice(0, 160).replace(/-$/, ""));
              setContent(text);
            } catch { setError("请检查文件是否为 UTF-8 文本。"); }
          }} />
        {content && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <label>标题<input name="title" required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} className={input} /></label>
              <label>访问路径<input name="slug" required maxLength={160} value={slug} onChange={(e) => setSlug(e.target.value)} className={input} /></label>
              <label>内容类型<select name="type" className={input}><option value="article">文章</option><option value="solution">技术方案</option></select></label>
            </div>
            {duplicate && <p role="alert" className="text-red-600">本站已有相同路径（含回收站），请修改路径。</p>}
            <details open>
              <summary className="cursor-pointer">预览正文 · {images.length} 张图片</summary>
              <pre className="mt-2 max-h-52 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-control-1 p-3 text-xs">{content}</pre>
            </details>
            {images.map((url) => (
              <div key={url} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3">
                <span className="min-w-0 flex-1 basis-48 break-all text-xs">{url}</span>
                {url.startsWith("/api/assets/") || /^https?:\/\//i.test(url)
                  ? <ImagePreview url={url} />
                  : <span className="text-xs text-amber-700">请补传本地图片或稍后编辑链接</span>}
                <AssetUpload label="替换图片" onUpload={(asset) => {
                  if (!asset.mime.startsWith("image/")) return setError("请上传图片。");
                  setContent((text) => replaceImageSource(text, url, assetPath(asset.key)));
                }} />
              </div>
            ))}
            <button className="bp-button bp-primary" disabled={pending || duplicate}>导入为草稿</button>
          </>
        )}
        {error && <p role="alert" className="text-red-600">{error}</p>}
      </form>
    </section>
  );
}

function ImagePreview({ url }: { url: string }) {
  const [open, setOpen] = useState(false);
  return open ? (
    // Render the exact source only after an explicit click, without forwarding the editor URL.
    // eslint-disable-next-line @next/next/no-img-element
    <img referrerPolicy="no-referrer" src={url} alt="导入图片预览" className="max-h-36 max-w-full" />
  ) : <button type="button" className="bp-button" onClick={() => setOpen(true)}>预览图片</button>;
}
