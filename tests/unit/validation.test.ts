import { describe, expect, it } from "vitest";
import { applicationSchema, carSchema, companySchema } from "@/lib/validation/catalog";

const car = {
  companyId: "6af11d281ec1d755d21c812e",
  make: "Toyota",
  model: "Corolla",
  year: "2024",
  type: "sedan",
  transmission: "automatic",
  seats: "5",
  pricePerDay: "42.50",
  photos: [],
};

describe("carSchema", () => {
  it("accepts a valid car and coerces numbers", () => {
    const r = carSchema.parse(car);
    expect(r.year).toBe(2024);
    expect(r.pricePerDay).toBe(42.5);
    expect(r.isAvailable).toBe(false);
  });
  it("only accepts photos from our own storage", () => {
    expect(carSchema.safeParse({ ...car, photos: ["/uploads/cars/abc-123.webp"] }).success).toBe(
      true,
    );
    expect(
      carSchema.safeParse({
        ...car,
        photos: ["https://store1.public.blob.vercel-storage.com/cars/abc-123.webp"],
      }).success,
    ).toBe(true);
    expect(carSchema.safeParse({ ...car, photos: ["https://evil.example/x.webp"] }).success).toBe(
      false,
    );
    expect(carSchema.safeParse({ ...car, photos: ["/uploads/../../.env.webp"] }).success).toBe(
      false,
    );
  });
  it("rejects zero prices and bad car types", () => {
    expect(carSchema.safeParse({ ...car, pricePerDay: "0" }).success).toBe(false);
    expect(carSchema.safeParse({ ...car, type: "spaceship" }).success).toBe(false);
  });
});

describe("companySchema", () => {
  it("requires http(s) websites", () => {
    const base = { name: "Acme", address: "1 Main St", city: "Austin", status: "active" };
    expect(companySchema.safeParse({ ...base, website: "https://acme.example" }).success).toBe(
      true,
    );
    expect(companySchema.safeParse({ ...base, website: "javascript:alert(1)" }).success).toBe(
      false,
    );
  });
});

describe("applicationSchema", () => {
  it("needs contact details and at least one car", () => {
    const ok = {
      companyName: "Acme Rentals",
      contactName: "Ann",
      email: "ann@acme.example",
      phone: "+1 555 0100",
      city: "Austin",
      address: "1 Main St",
      fleetSize: "3",
    };
    expect(applicationSchema.safeParse(ok).success).toBe(true);
    expect(applicationSchema.safeParse({ ...ok, fleetSize: "0" }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...ok, email: "nope" }).success).toBe(false);
  });
});
