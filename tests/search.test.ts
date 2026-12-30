import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSearchRequest, parseSearch, searchHref } from "../src/lib/search.ts";

const today = new Date("2026-12-30T12:00:00Z");

test("the home page asks for new software contracts", () => {
  const { filters, sort, order } = buildSearchRequest(parseSearch({}), today);
  assert.deepEqual(filters, {
    award_type_codes: ["A", "B", "C", "D"],
    naics_codes: { require: ["541511", "541512", "513210", "511210"] },
    time_period: [
      { start_date: "2025-12-30", end_date: "2026-12-30", date_type: "new_awards_only" },
    ],
  });
  assert.deepEqual([sort, order], ["Award Amount", "desc"]);
});

test("a search covers any industry over 5 years by default", () => {
  assert.deepEqual(buildSearchRequest(parseSearch({ q: " bridge repair " }), today).filters, {
    award_type_codes: ["A", "B", "C", "D"],
    keywords: ["bridge repair"],
    time_period: [{ start_date: "2021-12-30", end_date: "2026-12-30" }],
  });
});

test("a grant search uses grant codes only", () => {
  const search = parseSearch({ q: "bridge", type: "grants", years: "all", page: "3" });
  const request = buildSearchRequest(search, today);
  assert.deepEqual(request.filters.award_type_codes, ["02", "03", "04", "05"]);
  assert.equal(request.filters.time_period[0].start_date, "2007-10-01");
  assert.equal(request.page, 3);
});

test("bad URL values fall back to safe ones", () => {
  const fallback = { q: "", type: "contracts", years: "5", page: 1 };
  assert.deepEqual(parseSearch({ type: "x", years: "toString", page: "-4" }), fallback);
  assert.deepEqual(parseSearch({ page: "abc" }), fallback);
  assert.equal(parseSearch({ page: "999999" }).page, 500);
  assert.equal(parseSearch({ q: ["one", "two"] }).q, "one");
});

test("search links survive a round trip", () => {
  const search = parseSearch({ q: "R&D 100% + more", type: "grants", years: "1", page: "2" });
  const url = new URL(searchHref(search), "http://localhost");
  assert.deepEqual(parseSearch(Object.fromEntries(url.searchParams)), search);
  assert.equal(searchHref(parseSearch({})), "/");
});
