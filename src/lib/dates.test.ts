import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatDate,
  formatDuration,
  formatPeriod,
  formatYearMonth,
  formatYearRange,
  isoDate,
  monthsBetween,
  parseYearMonth,
  periodMonths,
} from "./dates.ts";

describe("parseYearMonth", () => {
  it("returns the first day of the month in UTC", () => {
    assert.equal(parseYearMonth("2022-01").toISOString(), "2022-01-01T00:00:00.000Z");
    assert.equal(parseYearMonth("2019-12").toISOString(), "2019-12-01T00:00:00.000Z");
  });

  it("rejects malformed values", () => {
    for (const value of ["2022-1", "2022-13", "2022-00", "22-01", "2022-01-15", ""]) {
      assert.throws(() => parseYearMonth(value), /Expected a YYYY-MM date/, value);
    }
  });
});

describe("monthsBetween", () => {
  it("counts whole calendar months", () => {
    assert.equal(monthsBetween(parseYearMonth("2019-07"), parseYearMonth("2022-01")), 30);
    assert.equal(monthsBetween(parseYearMonth("2022-01"), parseYearMonth("2022-01")), 0);
    assert.equal(monthsBetween(parseYearMonth("2022-03"), parseYearMonth("2022-01")), -2);
  });

  it("ignores the day of the month", () => {
    const start = new Date("2022-01-31T23:59:59Z");
    assert.equal(monthsBetween(start, new Date("2022-02-01T00:00:00Z")), 1);
  });
});

describe("periodMonths", () => {
  const now = new Date("2026-12-09T00:00:00Z");

  it("measures closed periods between their bounds", () => {
    assert.equal(periodMonths({ start: "2018-09", end: "2019-07" }, now), 10);
  });

  it("measures ongoing periods up to now", () => {
    assert.equal(periodMonths({ start: "2022-01" }, now), 59);
  });
});

describe("formatting", () => {
  it("formats months with English short names", () => {
    assert.equal(formatYearMonth("2018-09"), "Sep 2018");
    assert.equal(formatYearMonth("2022-01"), "Jan 2022");
  });

  it("formats closed and ongoing periods", () => {
    assert.equal(formatPeriod({ start: "2019-07", end: "2022-01" }), "Jul 2019 – Jan 2022");
    assert.equal(formatPeriod({ start: "2022-01" }), "Jan 2022 – Present");
  });

  it("formats year ranges", () => {
    assert.equal(formatYearRange({ start: "2019-07", end: "2022-01" }), "2019 – 2022");
    assert.equal(formatYearRange({ start: "2022-01" }), "2022 – Now");
  });

  it("formats durations in years and months", () => {
    assert.equal(formatDuration(30), "2 yrs 6 mos");
    assert.equal(formatDuration(12), "1 yr");
    assert.equal(formatDuration(13), "1 yr 1 mo");
    assert.equal(formatDuration(10), "10 mos");
    assert.equal(formatDuration(1), "1 mo");
  });

  it("rounds durations under a month up to one month", () => {
    assert.equal(formatDuration(0), "1 mo");
    assert.equal(formatDuration(-3), "1 mo");
  });

  it("formats dates in UTC regardless of the local timezone", () => {
    const midnightUtc = new Date("2024-01-15T00:00:00Z");
    assert.equal(formatDate(midnightUtc), "Jan 15, 2024");
    assert.equal(isoDate(midnightUtc), "2024-01-15");
    assert.equal(formatDate(new Date("2024-01-15T23:59:59Z")), "Jan 15, 2024");
  });
});
