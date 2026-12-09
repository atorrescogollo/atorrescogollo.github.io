import type { Period } from "../data/resume.ts";

/**
 * All formatting happens at build time and in UTC, so the output never
 * depends on the timezone of the machine running the build.
 */
const TIME_ZONE = "UTC";
const LOCALE = "en-US";

const monthYearFormat = new Intl.DateTimeFormat(LOCALE, {
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const dateFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeZone: TIME_ZONE });

const YEAR_MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** Parses `YYYY-MM` into the first day of that month (UTC). Throws on malformed input. */
export function parseYearMonth(value: string): Date {
  const match = YEAR_MONTH.exec(value);
  if (!match) {
    throw new Error(`Expected a YYYY-MM date, got "${value}"`);
  }
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
}

/** Whole calendar months from `start` to `end` (both UTC). Negative if `end` is earlier. */
export function monthsBetween(start: Date, end: Date): number {
  return (
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + (end.getUTCMonth() - start.getUTCMonth())
  );
}

/** Length of a period in months. Ongoing periods are measured up to `now`. */
export function periodMonths(period: Period, now: Date): number {
  const end = period.end === undefined ? now : parseYearMonth(period.end);
  return monthsBetween(parseYearMonth(period.start), end);
}

/** `"2022-01"` → `"Jan 2022"` */
export function formatYearMonth(value: string): string {
  return monthYearFormat.format(parseYearMonth(value));
}

/** `{ start: "2019-07", end: "2022-01" }` → `"Jul 2019 – Jan 2022"`; ongoing periods end in "Present". */
export function formatPeriod(period: Period): string {
  const end = period.end === undefined ? "Present" : formatYearMonth(period.end);
  return `${formatYearMonth(period.start)} – ${end}`;
}

/** `{ start: "2019-07", end: "2022-01" }` → `"2019 – 2022"`; ongoing periods end in "Now". */
export function formatYearRange(period: Period): string {
  const end = period.end === undefined ? "Now" : parseYearMonth(period.end).getUTCFullYear();
  return `${parseYearMonth(period.start).getUTCFullYear()} – ${end}`;
}

/** `30` → `"2 yrs 6 mos"`. Anything under a month counts as one month. */
export function formatDuration(months: number): string {
  const total = Math.max(1, Math.trunc(months));
  const years = Math.floor(total / 12);
  const rest = total % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? "yr" : "yrs"}`);
  if (rest > 0) parts.push(`${rest} ${rest === 1 ? "mo" : "mos"}`);
  return parts.join(" ");
}

/** `2024-01-15T00:00:00Z` → `"Jan 15, 2024"` */
export function formatDate(date: Date): string {
  return dateFormat.format(date);
}

/** `2024-01-15T00:00:00Z` → `"2024-01-15"`, for `<time datetime>`. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
