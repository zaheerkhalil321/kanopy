// Search options and the request they turn into. No network calls here.

export const PAGE_SIZE = 20;
export const MIN_QUERY = 3; // USAspending rejects shorter keywords
const MAX_QUERY = 200;
const MAX_PAGE = 500;
const EARLIEST_DATE = "2007-10-01"; // USAspending searches go back no further

export const PERIODS = {
  "1": "Last 12 months",
  "5": "Last 5 years",
  all: "Since Oct 2007",
} as const;

// One request can't mix contract and grant codes.
const AWARD_CODES = {
  contracts: ["A", "B", "C", "D"],
  grants: ["02", "03", "04", "05"],
};

// Custom programming, systems design, and software publishing (new and old code).
const SOFTWARE_INDUSTRIES = ["541511", "541512", "513210", "511210"];

export type AwardType = keyof typeof AWARD_CODES;
export type Period = keyof typeof PERIODS;
export type Search = { q: string; type: AwardType; years: Period; page: number };

type RawParams = Record<string, string | string[] | undefined>;

export function parseSearch(params: RawParams): Search {
  const get = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) ?? "";
  };
  const years = get("years");
  const page = Math.trunc(Number(get("page")));
  return {
    q: get("q").trim().slice(0, MAX_QUERY),
    type: get("type") === "grants" ? "grants" : "contracts",
    years: Object.hasOwn(PERIODS, years) ? (years as Period) : "5",
    page: page >= 1 ? Math.min(page, MAX_PAGE) : 1,
  };
}

export function searchHref({ q, type, years, page }: Search) {
  const params = new URLSearchParams();
  if (q) {
    params.set("q", q);
    params.set("type", type);
    params.set("years", years);
  }
  if (page > 1) params.set("page", String(page));
  return params.size ? `/?${params}` : "/";
}

function yearsBefore(date: Date, years: number) {
  const result = new Date(date);
  result.setUTCFullYear(result.getUTCFullYear() - years);
  return result.toISOString().slice(0, 10);
}

export function buildSearchRequest({ q, type, years, page }: Search, today: Date) {
  const end_date = today.toISOString().slice(0, 10);
  const filters = q
    ? {
        award_type_codes: AWARD_CODES[type],
        keywords: [q],
        time_period: [
          {
            start_date: years === "all" ? EARLIEST_DATE : yearsBefore(today, Number(years)),
            end_date,
          },
        ],
      }
    : {
        // Home page: software contracts first awarded in the last 12 months.
        award_type_codes: AWARD_CODES.contracts,
        naics_codes: { require: SOFTWARE_INDUSTRIES },
        time_period: [
          { start_date: yearsBefore(today, 1), end_date, date_type: "new_awards_only" },
        ],
      };
  return {
    filters,
    fields: [
      "Award ID",
      "Recipient Name",
      "Award Amount",
      "Description",
      "Awarding Agency",
      "Start Date",
    ],
    sort: "Award Amount",
    order: "desc",
    limit: PAGE_SIZE,
    page,
  };
}
