"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useState } from "react";
import { publicDocumentUrl, SITE_IDS, siteNames, siteOrigins } from "@/lib/sites";
import { reviewWarnings, type ReviewItem } from "@/lib/admin/publication";

export function PublicationReview({ items, onCancel, onConfirm }: {
  items: ReviewItem[];
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const [checked, setChecked] = useState(false);
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onCancel(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45" />
        <Dialog.Popup className="bp-admin fixed left-1/2 top-1/2 z-50 flex max-h-[90dvh] w-[min(92vw,660px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-border shadow-xl">
          <div className="bg-bg p-5">
            <Dialog.Title className="text-lg font-semibold text-heading">发布前复核</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-muted">
              即将公开 {items.length} 篇文档，任何人都能阅读。提示仅供参考，请逐项核对正文及图片。
            </Dialog.Description>
          </div>
          <div className="min-h-0 space-y-4 overflow-y-auto p-5">
            {SITE_IDS.map((site) => {
              const docs = items.filter((item) => item.site === site);
              return docs.length > 0 && (
                <section key={site}>
                  <h3 className="mb-2 font-medium">{siteNames[site]} · {docs.length} 篇 <span className="break-all text-xs text-muted">{siteOrigins[site]}</span></h3>
                  {docs.map((doc) => (
                    <details key={doc.id ?? doc.slug} className="mb-2 rounded-lg border border-border bg-bg p-3">
                      <summary className="cursor-pointer break-words">
                        {doc.title}
                        <span className="block break-all text-xs text-muted">{publicDocumentUrl(doc)}</span>
                        <span className="text-xs text-amber-700">{reviewWarnings(doc).join(" · ")}</span>
                      </summary>
                      <p className="mt-3 break-words text-muted">{doc.summary}</p>
                      <pre className="mt-2 whitespace-pre-wrap break-all text-xs">{doc.content}</pre>
                    </details>
                  ))}
                </section>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3 bg-bg p-5">
            <label className="mr-auto flex items-center gap-2">
              <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
              已核对站点、外链、截图和敏感信息
            </label>
            <button type="button" className="bp-button" onClick={onCancel}>取消</button>
            <button type="button" className="bp-button bp-primary" disabled={!checked} onClick={onConfirm}>确认发布</button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
