import { UsaSpendingError } from "@/lib/usaspending";
import { Notice } from "./notice";

/** Shows USAspending failures. Anything else goes to the error page. */
export function ApiError({ error, timeoutHint }: { error: unknown; timeoutHint: string }) {
  if (!(error instanceof UsaSpendingError)) throw error;
  return error.reason === "timeout" ? (
    <Notice title="USAspending took too long to answer">{timeoutHint}</Notice>
  ) : (
    <Notice title="USAspending isn’t responding properly">
      Reload the page in a minute to try again.
    </Notice>
  );
}
