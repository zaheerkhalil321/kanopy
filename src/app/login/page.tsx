import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

async function Form({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : "/"} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="grid min-h-dvh place-items-center bg-canopy px-5 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl shadow-black/20 [--focus:var(--color-accent)] sm:p-10">
        <h1 className="text-2xl font-semibold tracking-tight">Kanopy Projects</h1>
        <p className="mt-2 text-muted">Sign in with your team email and password.</p>
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
