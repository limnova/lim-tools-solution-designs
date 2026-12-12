"use client";

import { useState, useTransition } from "react";
import { Paperclip } from "lucide-react";
import { uploadAssetAction } from "@/app/(admin)/admin/library/actions";
import { allowedTypes, maxFileSize } from "@/lib/admin/files";

export type Asset = { name: string; key: string; mime: string };

export function AssetUpload({ onUpload, label = "上传附件" }: {
  onUpload: (asset: Asset) => void; label?: string;
}) {
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <div>
      <label className="bp-button cursor-pointer focus-within:outline">
        <Paperclip size={15} />{busy ? "上传中…" : label}
        <input type="file" className="sr-only" accept={Object.keys(allowedTypes).join(",")}
          disabled={busy} aria-label={label}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            if (file.size > maxFileSize) return setError("单个文件不能超过 4 MB。");
            setError("");
            start(async () => {
              const form = new FormData();
              form.set("asset", file);
              try {
                const result = await uploadAssetAction(form);
                if (result.asset) onUpload(result.asset);
                else setError(result.error);
              } catch {
                setError("附件上传失败，请稍后重试。");
              }
            });
          }}
        />
      </label>
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
