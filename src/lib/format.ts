const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export const formatCompactMoney = (value: number | null | undefined) =>
  value == null ? null : compact.format(value);

export const formatMoney = (value: number | null | undefined) =>
  value == null ? null : full.format(value);

/** Accepts "2026-01-31" and "2026-01-31 00:00:00". */
export function formatDate(value: string | null | undefined) {
  const date = new Date(`${value?.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : day.format(date);
}
