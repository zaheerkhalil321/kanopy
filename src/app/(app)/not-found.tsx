import Link from "next/link";
import { Notice } from "@/components/notice";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <Notice title="Project not found">
        USAspending has no project at this address.{" "}
        <Link href="/" className="font-medium text-accent underline">
          Back to search
        </Link>
      </Notice>
    </div>
  );
}
