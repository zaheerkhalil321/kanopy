import Link from "next/link";
import { formatCompactMoney, formatDate } from "@/lib/format";
import { searchHref, type Search } from "@/lib/search";
import type { ProjectSummary } from "@/lib/usaspending";

const list = "divide-y divide-line overflow-hidden rounded-xl border border-line bg-white";

export function ProjectList({ projects, search }: { projects: ProjectSummary[]; search: Search }) {
  // Carried to the project page, so its back link returns to these results.
  const backQuery = searchHref(search).slice(1);
  return (
    <ul className={list}>
      {projects.map((project) => (
        <li
          key={project.id}
          className="group relative grid gap-x-10 gap-y-3 px-5 py-5 hover:bg-accent-soft/60 sm:grid-cols-[1fr_auto] sm:px-6"
        >
          <div className="min-w-0">
            <h3 className="line-clamp-2 leading-snug font-medium break-words group-hover:text-accent-dark">
              {/* The ::after covers the row, so all of it is clickable. */}
              <Link
                href={`/projects/${encodeURIComponent(project.id)}${backQuery}`}
                className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
              >
                {project.description || `Award ${project.awardId}`}
              </Link>
            </h3>
            <p className="mt-2 text-sm break-words">{project.recipient}</p>
            <p className="mt-0.5 text-sm text-muted">{project.agency}</p>
          </div>
          <div className="flex items-baseline gap-3 sm:flex-col sm:items-end sm:gap-1">
            <span className="text-xl font-semibold tracking-tight text-accent-dark tabular-nums">
              {formatCompactMoney(project.amount) ?? "Not reported"}
            </span>
            {project.startDate && (
              <span className="text-sm text-muted">Starts {formatDate(project.startDate)}</span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ProjectListSkeleton() {
  return (
    <div role="status">
      <p className="sr-only">Loading from USAspending. This can take up to 30 seconds.</p>
      <div aria-hidden className={`${list} motion-safe:animate-pulse`}>
        {Array.from({ length: 6 }, (_, row) => (
          <div key={row} className="flex justify-between gap-10 px-6 py-6">
            <div className="flex-1 space-y-3">
              <div className="h-4 w-4/5 rounded bg-line" />
              <div className="h-3 w-2/5 rounded bg-line" />
              <div className="h-3 w-1/3 rounded bg-line" />
            </div>
            <div className="h-6 w-20 rounded bg-line" />
          </div>
        ))}
      </div>
      <p aria-hidden className="mt-4 text-center text-sm text-muted">
        Loading from USAspending. This can take up to 30 seconds.
      </p>
    </div>
  );
}
