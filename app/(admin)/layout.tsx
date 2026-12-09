import Link from "next/link";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { auth } from "@/auth";
import { Logo } from "@/components/site/logo";
import { logoutAction } from "./actions";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Auth.js reads Web Crypto, which cannot be prerendered. Keep the whole
  // admin shell at request time.
  await io();
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4 sm:px-6">
          <Logo compact />
          <span className="rounded border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">
            后台
          </span>
          <nav className="ml-2" aria-label="后台导航">
            <Link
              href="/admin"
              className="rounded-md px-2 py-1 text-[13px] text-muted transition-colors hover:bg-subtle hover:text-fg"
            >
              文档
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <Link
              href="/"
              className="text-[12px] text-muted transition-colors hover:text-fg"
            >
              查看站点
            </Link>
            <span className="hidden text-[12px] text-muted sm:inline">
              {session.user.email}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-md border border-border px-2.5 py-1 text-[12px] text-muted transition-colors hover:bg-subtle hover:text-fg"
              >
                退出
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
