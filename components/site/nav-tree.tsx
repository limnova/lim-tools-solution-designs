"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections, type MockDocument } from "@/mocks/documents";

const itemBase =
  "block -ml-2 rounded-[6px] px-2 py-[3px] text-[14px] leading-6 transition-colors";

const activeItem =
  "bg-surface-2 font-medium text-heading outline outline-1 -outline-offset-1 outline-control-2";

const inactiveItem =
  "text-fg hover:text-heading hover:underline underline-offset-[2px] decoration-1 decoration-heading";

function DocLink({ doc, pathname }: { doc: MockDocument; pathname: string }) {
  const { href } = doc;
  const active = pathname === href;

  return (
    <Link
      href={href}
      title={doc.title}
      aria-current={active ? "page" : undefined}
      className={[itemBase, active ? activeItem : inactiveItem].join(" ")}
    >
      <span className="line-clamp-2 wrap-anywhere">{doc.title}</span>
    </Link>
  );
}

function SectionLink({
  href,
  label,
  pathname,
}: {
  href: string;
  label: string;
  pathname: string;
}) {
  const active = pathname === href;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={[
        "block py-[3px] text-[13.5px] leading-[22px] font-medium transition-colors hover:underline underline-offset-[2px] decoration-1",
        active
          ? "font-medium text-heading decoration-heading"
          : "text-muted hover:text-heading decoration-muted-strong",
      ].join(" ")}
    >
      {label}
    </Link>
  );
}

export function NavTree() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-5" aria-label="站点导航">
      {sections.map((section) => (
        <div key={section.href}>
          <SectionLink href={section.href} label={section.title} pathname={pathname} />
          <div className="mt-0.5 flex flex-col">
            {section.docs.map((doc) => (
              <DocLink key={doc.href} doc={doc} pathname={pathname} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
