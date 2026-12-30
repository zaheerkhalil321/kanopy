"use client";

import { useActionState } from "react";
import { login } from "./actions";

const field =
  "mt-1.5 block w-full h-12 rounded-lg border border-line-strong bg-white px-3.5 text-base";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, null);

  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm font-medium">
        Email
        {/* Not type="email": the browser would reject stray spaces we trim. */}
        <input
          name="email"
          defaultValue={state?.email}
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          className={field}
        />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={field}
        />
      </label>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {state?.error}
      </p>
      <button
        disabled={pending}
        className="h-12 w-full rounded-lg bg-accent px-4 font-medium text-white hover:bg-accent-dark disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
