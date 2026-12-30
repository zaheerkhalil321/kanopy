import "server-only";
import { buildSearchRequest, type Search } from "./search";

const API = "https://api.usaspending.gov/api/v2";
const TIMEOUT_MS = 30_000;
const CACHE_SECONDS = 60 * 60;

export type ProjectSummary = {
  id: string;
  awardId: string;
  description: string | null;
  recipient: string | null;
  agency: string | null;
  amount: number | null;
  startDate: string | null;
};

type SearchResponse = {
  results: {
    generated_internal_id: string;
    "Award ID": string;
    "Recipient Name": string | null;
    "Award Amount": number | null;
    Description: string | null;
    "Awarding Agency": string | null;
    "Start Date": string | null;
  }[];
  page_metadata: { hasNext: boolean };
};

type Agency = {
  toptier_agency: { name: string } | null;
  subtier_agency: { name: string } | null;
  office_agency_name: string | null;
} | null;

type Place = {
  city_name: string | null;
  county_name: string | null;
  state_name: string | null;
  country_name: string | null;
} | null;

type Code = { code?: string; description?: string } | null;

/** Contracts and grants share this shape, but each leaves some fields out. */
export type Project = {
  generated_unique_award_id: string;
  category: string;
  piid?: string | null;
  fain?: string | null;
  uri?: string | null;
  type_description: string | null;
  description: string | null;
  total_obligation: number | null;
  total_outlay: number | null;
  base_and_all_options: number | null;
  non_federal_funding?: number | null;
  date_signed: string | null;
  awarding_agency: Agency;
  funding_agency: Agency;
  period_of_performance: {
    start_date: string | null;
    end_date: string | null;
    potential_end_date?: string | null;
  } | null;
  recipient: {
    recipient_name: string | null;
    recipient_uei: string | null;
    parent_recipient_name: string | null;
    location: Place;
  } | null;
  place_of_performance: Place;
  latest_transaction_contract_data?: {
    extent_competed_description: string | null;
    type_set_aside_description: string | null;
    type_of_contract_pricing_description: string | null;
    number_of_offers_received: string | null;
  } | null;
  naics_hierarchy?: { base_code?: Code } | null;
  psc_hierarchy?: { base_code?: Code } | null;
  cfda_info?: { cfda_number: string; cfda_title: string }[] | null;
};

export class UsaSpendingError extends Error {
  constructor(readonly reason: "timeout" | "unavailable") {
    super(`USAspending request failed: ${reason}`);
  }
}

/** Returns null for a 404. Only successful responses are cached. */
async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const response = await fetch(API + path, {
      ...init,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: CACHE_SECONDS },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as T;
  } catch (error) {
    console.error(`USAspending ${path} failed:`, error);
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    throw new UsaSpendingError(timedOut ? "timeout" : "unavailable");
  }
}

export async function searchProjects(search: Search) {
  const data = await request<SearchResponse>("/search/spending_by_award/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(buildSearchRequest(search, new Date())),
  });
  if (!data) throw new UsaSpendingError("unavailable");
  return {
    hasNext: data.page_metadata.hasNext,
    projects: data.results.map(
      (row): ProjectSummary => ({
        id: row.generated_internal_id,
        awardId: row["Award ID"],
        description: row.Description,
        recipient: row["Recipient Name"],
        agency: row["Awarding Agency"],
        amount: row["Award Amount"],
        startDate: row["Start Date"],
      }),
    ),
  };
}

export async function getProject(id: string) {
  // Every contract and grant ID starts this way, so skip the call for others.
  if (!/^(CONT|ASST)_/.test(id)) return null;
  return request<Project>(`/awards/${encodeURIComponent(id)}/`);
}
