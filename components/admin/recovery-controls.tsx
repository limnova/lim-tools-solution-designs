"use client";

import { useRef } from "react";
import { recoverAction } from "@/app/(admin)/admin/recovery/actions";
import { DeleteConfirm } from "./delete-confirm";

export function RecoveryControls({ id, trash }: { id: number; trash: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  return (
    <div className="flex shrink-0 items-center gap-4">
      {trash && (
        <form action={recoverAction}>
          <input type="hidden" name="id" value={id} />
          <button name="operation" value="restore" className="bp-button">恢复为草稿</button>
        </form>
      )}
      <form ref={form} action={recoverAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="operation" value={trash ? "purge" : "discard"} />
        <DeleteConfirm disabled={false} onConfirm={() => form.current?.requestSubmit()}
          label={trash ? "永久删除" : "丢弃副本"} title="确认永久删除？">
          {trash ? "正文、历史版本和工作副本都将永久删除，无法撤销。" : "此自动保存副本将无法恢复。"}
        </DeleteConfirm>
      </form>
    </div>
  );
}
