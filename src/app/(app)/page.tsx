import Link from "next/link";
import { Suspense } from "react";
import { Band } from "@/components/band";
import { ApiError } from "@/components/api-error";
import { Notice } from "@/components/notice";
import { ProjectList, ProjectListSkeleton } from "@/components/project-list";
import { SearchForm } from "@/components/search-form";
import { requireUser } from "@/lib/require-user";
import { MIN_QUERY, PERIODS, parseSearch, searchHref, type Search } from "@/lib/search";
import { searchProjects } from "@/lib/usaspending";

const content = "mx-auto max-w-5xl px-5 py-8 sm:py-10";
const EXAMPLES = ["cybersecurity", "cloud migration", "bridge repair", "weather satellite"];

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense
      fallback={
        <>
          <Band>
            <div className="h-15 rounded-xl bg-white/15" />
          </Band>
          <div className={content}>
            <ProjectListSkeleton />
          </div>
        </>
      }
    >
      <SearchPage searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchPage({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  await requireUser();
  const search = parseSearch(await searchParams);
  const tooShort = search.q.length > 0 && search.q.length < MIN_QUERY;
  const Title = search.q ? "h1" : "h2";

  return (
    <>
      <Band>
        {!search.q && (
          <h1 className="mb-6 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Find government projects
          </h1>
        )}
        <SearchForm search={search} />
        {!search.q && (
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-canopy-soft">
            Try
            {EXAMPLES.map((q) => (
              <Link
                key={q}
                href={searchHref({ ...search, q, page: 1 })}
                className="text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
              >
                {q}
              </Link>
            ))}
          </p>
        )}
      </Band>
      <div className={content}>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <Title className="text-xl font-semibold tracking-tight break-words sm:text-2xl">
              {search.q ? `Results for “${search.q}”` : "New software contracts"}
            </Title>
            <p className="mt-1 text-sm text-muted">
              {search.q
                ? `${PERIODS[search.years]}, largest first`
                : "Software and IT services first awarded in the last 12 months, largest first"}
            </p>
          </div>
          {search.q && <TypeSwitch search={search} />}
        </div>
        {tooShort ? (
          <Notice title="Search for something longer">
            USAspending needs at least {MIN_QUERY} characters.
          </Notice>
        ) : (
          // A new key shows the loading state again for each new search.
          <Suspense key={searchHref(search)} fallback={<ProjectListSkeleton />}>
            <Results search={search} />
          </Suspense>
        )}
      </div>
    </>
  );
}

function TypeSwitch({ search }: { search: Search }) {
  return (
    <nav aria-label="Award type" className="flex rounded-lg border border-line bg-white p-1">
      {(["contracts", "grants"] as const).map((type) => (
        <Link
          key={type}
          href={searchHref({ ...search, type, page: 1 })}
          aria-current={search.type === type ? "page" : undefined}
          className="rounded-md px-4 py-1.5 text-sm font-medium capitalize text-muted hover:text-ink aria-[current=page]:bg-accent aria-[current=page]:text-white"
        >
          {type}
        </Link>
      ))}
    </nav>
  );
}

async function Results({ search }: { search: Search }) {
  let data;
  try {
    data = await searchProjects(search);
  } catch (error) {
    return (
      <ApiError
        error={error}
        timeoutHint={
          search.q
            ? "Try a shorter time period or different words."
            : "Reload the page to try again."
        }
      />
    );
  }

  const { projects, hasNext } = data;
  const link =
    "inline-block rounded-lg border border-line bg-white px-5 py-2.5 font-medium hover:border-accent hover:text-accent-dark";
  return (
    <>
      {projects.length > 0 ? (
        <ProjectList projects={projects} search={search} />
      ) : (
        <Notice title={search.page > 1 ? "No more projects" : `No ${search.type} found`}>
          {search.page === 1 &&
            "Try different words, a longer time period, or the other award type."}
        </Notice>
      )}
      {(search.page > 1 || hasNext) && (
        <nav aria-label="Pages" className="mt-6 grid grid-cols-3 items-center text-sm">
          <span>
            {search.page > 1 && (
              <Link href={searchHref({ ...search, page: search.page - 1 })} className={link}>
                Previous
              </Link>
            )}
          </span>
          <span className="text-center text-muted">Page {search.page}</span>
          <span className="text-right">
            {hasNext && (
              <Link href={searchHref({ ...search, page: search.page + 1 })} className={link}>
                Next
              </Link>
            )}
          </span>
        </nav>
      )}
    </>
  );
}
