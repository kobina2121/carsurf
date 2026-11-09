import { describe, expect, it } from "vitest";
import { carFiltersToQuery, parseCarFilters } from "@/lib/search-params";

describe("parseCarFilters", () => {
  it("keeps valid filters", () => {
    const f = parseCarFilters({
      location: " San Diego ",
      pickup: "2026-12-02",
      return: "2026-12-05",
      type: "suv",
      transmission: "manual",
      seats: "5",
      sort: "price-asc",
    });
    expect(f).toMatchObject({
      location: "San Diego",
      pickup: "2026-12-02",
      return: "2026-12-05",
      type: "suv",
      transmission: "manual",
      seats: 5,
      sort: "price-asc",
      page: 1,
    });
  });
  it("drops unknown values and invalid date pairs", () => {
    const f = parseCarFilters({
      type: "rocket",
      sort: "random",
      pickup: "2026-12-05",
      return: "2026-12-01",
    });
    expect(f.type).toBe("");
    expect(f.sort).toBe("recommended");
    expect(f.pickup).toBe("");
    expect(f.return).toBe("");
  });
  it("swaps a reversed price range", () => {
    const f = parseCarFilters({ minPrice: "90", maxPrice: "40" });
    expect([f.minPrice, f.maxPrice]).toEqual([40, 90]);
  });
  it("ignores array values from repeated params", () => {
    expect(parseCarFilters({ location: ["a", "b"] }).location).toBe("");
  });
});

describe("carFiltersToQuery", () => {
  it("omits empty values and defaults", () => {
    expect(carFiltersToQuery({ location: "", sort: "recommended", page: 1, type: "suv" })).toBe(
      "?type=suv",
    );
    expect(carFiltersToQuery({})).toBe("");
  });
});
