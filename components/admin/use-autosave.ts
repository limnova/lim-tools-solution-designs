"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { autosaveAction, cleanCopyAction } from "@/app/(admin)/admin/recovery/actions";
import type { EditorFields } from "@/db/schema";

export function useAutosave(
  token: string,
  documentId: number | null,
  dirty: boolean,
  pending: boolean,
  fields: EditorFields,
) {
  const savedCopy = useRef(false);
  const serialized = JSON.stringify(fields);
  const snapshot = useMemo(() => JSON.parse(serialized) as EditorFields, [serialized]);
  const [result, setResult] = useState<{ snapshot: EditorFields; ok: boolean }>();

  useEffect(() => {
    if (pending) return;
    if (!dirty) {
      if (savedCopy.current) {
        savedCopy.current = false;
        void cleanCopyAction(token).catch(() => { savedCopy.current = true; });
      }
      return;
    }
    let current = true;
    const timer = setTimeout(async () => {
      savedCopy.current = true;
      const ok = await autosaveAction({ token, documentId, fields: snapshot })
        .catch(() => false);
      if (current) setResult({ snapshot, ok });
    }, 900);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [token, documentId, dirty, pending, snapshot]);

  if (result?.snapshot !== snapshot) return "未保存";
  return result.ok ? "已自动保存" : "自动保存失败，请手动保存";
}
