import { describe, expect, it } from "vitest";
import {
  MAX_RENTAL_DAYS,
  addDaysISO,
  daysBetween,
  formatDate,
  parseDateRange,
  parseISODate,
} from "@/lib/dates";

describe("parseISODate", () => {
  it("parses valid calendar dates as UTC midnight", () => {
    expect(parseISODate("2026-12-02")?.toISOString()).toBe("2026-12-02T00:00:00.000Z");
  });
  it("rejects impossible or badly formatted dates", () => {
    expect(parseISODate("2026-02-31")).toBeNull();
    expect(parseISODate("2026-13-01")).toBeNull();
    expect(parseISODate("12/02/2026")).toBeNull();
    expect(parseISODate("")).toBeNull();
    expect(parseISODate(undefined)).toBeNull();
  });
});

describe("parseDateRange", () => {
  it("counts days as return minus pickup", () => {
    expect(parseDateRange("2026-12-02", "2026-12-05")?.days).toBe(3);
  });
  it("requires return after pickup", () => {
    expect(parseDateRange("2026-12-05", "2026-12-05")).toBeNull();
    expect(parseDateRange("2026-12-05", "2026-12-02")).toBeNull();
  });
  it(`caps rentals at ${MAX_RENTAL_DAYS} days`, () => {
    expect(parseDateRange("2026-01-01", addDaysISO("2026-01-01", MAX_RENTAL_DAYS))?.days).toBe(
      MAX_RENTAL_DAYS,
    );
    expect(parseDateRange("2026-01-01", addDaysISO("2026-01-01", MAX_RENTAL_DAYS + 1))).toBeNull();
  });
  it("handles month and leap-year boundaries", () => {
    expect(parseDateRange("2028-02-28", "2028-03-01")?.days).toBe(2);
    expect(parseDateRange("2026-12-31", "2027-01-01")?.days).toBe(1);
  });
});

describe("helpers", () => {
  it("adds days across months", () => {
    expect(addDaysISO("2026-11-30", 1)).toBe("2026-12-01");
  });
  it("measures whole days", () => {
    expect(daysBetween(parseISODate("2026-11-01")!, parseISODate("2026-11-08")!)).toBe(7);
  });
  it("formats short dates in UTC", () => {
    expect(formatDate("2026-12-02")).toBe("Wed, Dec 2");
  });
});
