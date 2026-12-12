import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { auth } from "@/auth";
import { LoginForm } from "@/components/auth/login-form";
import { Logo } from "@/components/site/logo";
import { requestSite } from "@/lib/request-site";

export const metadata: Metadata = {
  title: "登录",
  robots: { index: false, follow: false },
};

export const instant = false;

type Props = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const { callbackUrl } = await searchParams;
  const target =
    callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//")
      ? callbackUrl
      : "/admin";

  await io();
  const session = await auth();
  if (session) redirect(target);

  return (
    <div className="grid min-h-dvh place-items-center bg-surface-2 px-4 py-12">
      <div className="w-full max-w-[420px] rounded-xl border border-border bg-bg p-8 shadow-sm sm:p-10">
        <Logo site={await requestSite()} />
        <h1 className="mt-8 text-2xl font-semibold tracking-tight text-fg">
          登录写作后台
        </h1>
        <p className="mt-2 text-[14px] leading-6 text-muted">
          使用管理员账号登录，创建、编辑和发布内容。
        </p>

        <LoginForm callbackUrl={target} />

        <p className="mt-8 text-center text-[12px] text-muted">
          <Link href="/" className="transition-colors hover:text-fg">
            ← 返回文档
          </Link>
        </p>
      </div>
    </div>
  );
}
