"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/login/actions";
import type { LoginState } from "@/lib/action-state";

const initialState: LoginState = {};

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      <label className="block">
        <span className="mb-1.5 block text-[13px] font-medium text-fg">
          邮箱
        </span>
        <input
          name="email"
          type="email"
          required
          autoComplete="username"
          placeholder="admin@blueprint.local"
          className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm text-fg outline-none transition-colors placeholder:text-muted focus:border-accent"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-[13px] font-medium text-fg">
          密码
        </span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm text-fg outline-none transition-colors focus:border-accent"
        />
      </label>

      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-[13px] text-red-600 dark:text-red-400"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="h-10 w-full rounded-md bg-[#1677ff] text-[14px] font-medium text-white transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "登录中…" : "登录"}
      </button>
    </form>
  );
}
