import { describe, expect, it } from "vitest";
import { formatMoney, initials, slugify } from "@/lib/utils";

describe("utils", () => {
  it("formats cents as dollars", () => {
    expect(formatMoney(4200)).toBe("$42");
    expect(formatMoney(4250)).toBe("$42.50");
    expect(formatMoney(12600)).toBe("$126");
  });
  it("makes URL-safe slugs", () => {
    expect(slugify("Golden Gate Car Hire!")).toBe("golden-gate-car-hire");
    expect(slugify("  Café Rentals  ")).toBe("cafe-rentals");
  });
  it("takes up to two initials", () => {
    expect(initials("Jamie Test")).toBe("JT");
    expect(initials("Maya Lee Chen")).toBe("ML");
  });
});
