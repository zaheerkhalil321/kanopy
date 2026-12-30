import Form from "next/form";
import { MIN_QUERY, PERIODS, type Search } from "@/lib/search";
import { Select } from "./select";

export function SearchForm({ search }: { search: Search }) {
  return (
    // The key resets the fields when a link changes the search.
    <Form
      key={`${search.q}|${search.type}|${search.years}`}
      action="/"
      role="search"
      className="flex flex-col rounded-xl bg-white p-1.5 text-ink shadow-lg shadow-black/15 [--focus:var(--color-accent)] sm:flex-row sm:items-stretch"
    >
      <input type="hidden" name="type" value={search.type} />
      <div className="relative min-w-0 flex-1">
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
        >
          <circle cx="9" cy="9" r="5.5" />
          <path d="m13.5 13.5 3.5 3.5" />
        </svg>
        <input
          type="search"
          name="q"
          defaultValue={search.q}
          aria-label="Search government projects"
          aria-describedby="search-help"
          placeholder="Search by topic or company"
          className="h-12 w-full rounded-lg pr-3 pl-12 placeholder:text-muted"
        />
      </div>
      <div className="border-t border-line sm:my-1.5 sm:w-48 sm:border-t-0 sm:border-l">
        <Select
          name="years"
          defaultValue={search.years}
          aria-label="Time period"
          options={PERIODS}
          className="h-12 rounded-lg sm:h-9"
        />
      </div>
      <button className="mt-1.5 h-12 rounded-lg bg-accent px-7 font-medium text-white hover:bg-accent-dark sm:mt-0 sm:ml-1.5">
        Search
      </button>
      <span id="search-help" className="sr-only">
        Use at least {MIN_QUERY} characters.
      </span>
    </Form>
  );
}
