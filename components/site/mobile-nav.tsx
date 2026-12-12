"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import type { Navigation } from "@/lib/navigation";
import type { Site } from "@/lib/sites";
import { Logo } from "./logo";
import { NavTree } from "./nav-tree";

export function MobileNav({ nav, site }: { nav: Navigation; site: Site }) {
  const [open, setOpen] = useState(false);

  function handleClick(event: React.MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("a")) {
      setOpen(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label="打开导航"
        className="grid size-8 place-items-center rounded-[8px] text-fg transition-colors hover:bg-control-1 lg:hidden"
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-[18px]">
          <path
            d="M4 7h16M4 12h16M4 17h10"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]" />
        <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-[86%] max-w-sm flex-col border-r border-border bg-bg shadow-2xl">
          <div className="flex h-12 items-center justify-between border-b border-border px-4">
            <Dialog.Title className="sr-only">站点导航</Dialog.Title>
            <Logo site={site} />
            <Dialog.Close
              aria-label="关闭导航"
              className="grid size-8 place-items-center rounded-[8px] text-muted transition-colors hover:bg-control-1 hover:text-fg"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4">
                <path
                  d="m6 6 12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </Dialog.Close>
          </div>
          <div
            className="flex-1 overflow-y-auto px-4 py-6 scroll-thin"
            onClick={handleClick}
          >
            <NavTree nav={nav} />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
