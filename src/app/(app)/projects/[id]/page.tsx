import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Band } from "@/components/band";
import { ApiError } from "@/components/api-error";
import { formatDate, formatMoney } from "@/lib/format";
import { requireUser } from "@/lib/require-user";
import { parseSearch, searchHref } from "@/lib/search";
import { getProject, type Project } from "@/lib/usaspending";

export const metadata: Metadata = { title: "Project" };

const content = "mx-auto max-w-5xl px-5 py-8 sm:py-10";

export default function ProjectPage({ params, searchParams }: PageProps<"/projects/[id]">) {
  return (
    <Suspense
      fallback={
        <>
          <Band>
            <div className="h-32" />
          </Band>
          <p role="status" className={`${content} text-muted`}>
            Loading project from USAspending…
          </p>
        </>
      }
    >
      <ProjectDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function decodeId(id: string) {
  try {
    return decodeURIComponent(id);
  } catch {
    notFound();
  }
}

async function ProjectDetail({ params, searchParams }: PageProps<"/projects/[id]">) {
  await requireUser();
  const id = decodeId((await params).id);

  let project;
  try {
    project = await getProject(id);
  } catch (error) {
    return (
      <div className={content}>
        <ApiError error={error} timeoutHint="Reload the page to try again." />
      </div>
    );
  }
  if (!project) notFound();

  const contract = project.latest_transaction_contract_data;
  const period = project.period_of_performance;
  const recipient = project.recipient;
  const back = searchHref(parseSearch(await searchParams));
  const agency = project.awarding_agency?.toptier_agency?.name;
  const awardId = project.piid ?? project.fain ?? project.uri;

  return (
    <article>
      <Band>
        <Link
          href={back}
          className="text-sm text-canopy-soft underline-offset-4 hover:text-white hover:underline"
        >
          ← Back to {back === "/" ? "projects" : "results"}
        </Link>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-balance break-words sm:text-4xl">
          {recipient?.recipient_name ?? `Award ${awardId}`}
        </h1>
        <p className="mt-2 text-canopy-soft">
          <span className="capitalize">{project.category}</span>
          {agency && ` from the ${agency}`}
        </p>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/15 pt-6 md:grid-cols-4">
          <Fact label="Committed so far" value={formatMoney(project.total_obligation)} />
          <Fact label="Paid out so far" value={formatMoney(project.total_outlay)} />
          <Fact label="Starts" value={formatDate(period?.start_date)} />
          <Fact label="Ends" value={formatDate(period?.end_date)} />
        </dl>
      </Band>

      <div className={content}>
        <h2 className="text-xl font-semibold tracking-tight">About this project</h2>
        <p className="mt-3 max-w-[70ch] leading-relaxed break-words">
          {project.description || "No description was reported for this project."}
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <Section
            title="Funding"
            rows={[
              ["Possible total with options", formatMoney(project.base_and_all_options)],
              ["Non-federal funding", formatMoney(project.non_federal_funding)],
              ["Pricing", contract?.type_of_contract_pricing_description],
            ]}
          />
          <Section
            title="Dates"
            rows={[
              ["Signed", formatDate(project.date_signed)],
              ["Could extend to", formatDate(period?.potential_end_date)],
            ]}
          />
          <Section
            title="Agency"
            rows={[
              ["Awarded by", agencyName(project.awarding_agency)],
              ["Office", project.awarding_agency?.office_agency_name],
              ["Funded by", agencyName(project.funding_agency)],
            ]}
          />
          <Section
            title="Recipient"
            rows={[
              ["Name", recipient?.recipient_name],
              [
                "Parent organization",
                recipient?.parent_recipient_name !== recipient?.recipient_name
                  ? recipient?.parent_recipient_name
                  : null,
              ],
              ["Unique Entity ID", recipient?.recipient_uei],
              ["Location", placeName(recipient?.location)],
            ]}
          />
          <Section
            title="Work"
            rows={[
              ["Place", placeName(project.place_of_performance)],
              ["Industry (NAICS)", codeName(project.naics_hierarchy?.base_code)],
              ["Product or service", codeName(project.psc_hierarchy?.base_code)],
              [
                "Program",
                project.cfda_info?.map((p) => `${p.cfda_title} (${p.cfda_number})`).join("; "),
              ],
            ]}
          />
          <Section
            title="Award"
            rows={[
              ["Award ID", awardId],
              ["Type", project.type_description],
              ["Competition", contract?.extent_competed_description],
              ["Set-aside", contract?.type_set_aside_description],
              ["Offers received", contract?.number_of_offers_received],
            ]}
          />
        </div>

        <p className="mt-8">
          <a
            href={`https://www.usaspending.gov/award/${encodeURIComponent(project.generated_unique_award_id)}/`}
            target="_blank"
            rel="noreferrer"
            className="inline-block rounded-lg border border-line bg-white px-5 py-2.5 font-medium text-accent-dark hover:border-accent"
          >
            View the full record on USAspending.gov
          </a>
        </p>
      </div>
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-sm text-canopy-soft">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums sm:text-xl">
        {value ?? "Not reported"}
      </dd>
    </div>
  );
}

function Section({ title, rows }: { title: string; rows: [string, string | null | undefined][] }) {
  const filled = rows.filter(([, value]) => value);
  if (filled.length === 0) return null;
  return (
    <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
      <h2 className="font-semibold">{title}</h2>
      <dl className="mt-3 space-y-2.5 text-sm">
        {filled.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[9rem_1fr] gap-4">
            <dt className="text-muted">{label}</dt>
            <dd className="min-w-0 break-words tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function agencyName(agency: Project["awarding_agency"]) {
  const names = [agency?.subtier_agency?.name, agency?.toptier_agency?.name];
  return [...new Set(names.filter(Boolean))].join(", ");
}

function placeName(place: Project["place_of_performance"] | undefined) {
  if (!place) return null;
  const { city_name, county_name, state_name, country_name } = place;
  return [city_name ?? (county_name && `${county_name} County`), state_name, country_name]
    .filter(Boolean)
    .join(", ");
}

function codeName(code: { code?: string; description?: string } | null | undefined) {
  return code?.code ? `${code.description ?? ""} (${code.code})`.trim() : null;
}
