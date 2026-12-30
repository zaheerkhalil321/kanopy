import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/login/actions";
import { requireUser } from "@/lib/require-user";

async function Account() {
  const email = await requireUser();
  return (
    <form action={logout} className="flex min-w-0 items-center gap-4 text-sm">
      <span className="hidden truncate text-canopy-soft sm:block">{email}</span>
      <button className="shrink-0 rounded-lg border border-white/30 px-3.5 py-1.5 font-medium hover:bg-white/10">
        Sign out
      </button>
    </form>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-white/15 bg-canopy text-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-6 px-5">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Kanopy Projects
          </Link>
          <Suspense>
            <Account />
          </Suspense>
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
