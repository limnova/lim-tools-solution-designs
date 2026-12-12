import { DOC_TYPES } from "@/lib/admin/filters";
import type { DocType } from "@/lib/navigation";

export function TypeTag({ type }: { type: DocType }) {
  return <span className={"bp-tag " + type}>{DOC_TYPES[type]}</span>;
}
export function Status({ status }: { status: "draft" | "published" }) {
  return (
    <span className={"bp-status " + status}>
      {status === "published" ? "已发布" : "草稿"}
    </span>
  );
}
