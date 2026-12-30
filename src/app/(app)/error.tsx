"use client";

import { useEffect } from "react";
import { Notice } from "@/components/notice";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <Notice title="Something went wrong">
        <button onClick={() => retry()} className="font-medium text-accent underline">
          Try again
        </button>
      </Notice>
    </div>
  );
}
