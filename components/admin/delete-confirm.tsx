"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  label: string;
  title: string;
  children: ReactNode;
  disabled: boolean;
  onConfirm: () => void;
  className?: string;
};

export function DeleteConfirm({
  label,
  title,
  children,
  disabled,
  onConfirm,
  className = "text-red-500",
}: Props) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger
        type="button"
        className={className}
        disabled={disabled}
      >
        {label}
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45" />
        <AlertDialog.Popup className="bp-admin bp-confirm">
          <div className="flex items-start gap-3">
            <TriangleAlert
              className="mt-0.5 shrink-0 text-amber-500"
              size={22}
            />
            <div className="min-w-0">
              <AlertDialog.Title className="font-semibold text-[16px] text-heading">
                {title}
              </AlertDialog.Title>
              <AlertDialog.Description className="mt-2 text-muted">
                {children}
              </AlertDialog.Description>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <AlertDialog.Close className="bp-button">取消</AlertDialog.Close>
            <AlertDialog.Close
              className="bp-button bp-danger"
              disabled={disabled}
              onClick={onConfirm}
            >
              确认删除
            </AlertDialog.Close>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
