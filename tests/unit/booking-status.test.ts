import { describe, expect, it } from "vitest";
import { allowedActions } from "@/lib/bookings/status";
import { addDaysISO, toISODate } from "@/lib/dates";

const today = toISODate(new Date());
const future = addDaysISO(today, 5);
const past = addDaysISO(today, -5);
const renter = { role: "renter" as const, userId: "u1" };
const admin = { role: "admin" as const };

describe("allowedActions: renter", () => {
  it("can cancel own pending or confirmed booking before pickup", () => {
    expect(allowedActions({ status: "pending", pickupDate: future, userId: "u1" }, renter)).toEqual(
      ["cancel"],
    );
    expect(
      allowedActions({ status: "confirmed", pickupDate: future, userId: "u1" }, renter),
    ).toEqual(["cancel"]);
  });
  it("cannot cancel on or after the pickup date", () => {
    expect(
      allowedActions({ status: "confirmed", pickupDate: today, userId: "u1" }, renter),
    ).toEqual([]);
    expect(allowedActions({ status: "confirmed", pickupDate: past, userId: "u1" }, renter)).toEqual(
      [],
    );
  });
  it("cannot touch someone else's booking", () => {
    expect(allowedActions({ status: "pending", pickupDate: future, userId: "u2" }, renter)).toEqual(
      [],
    );
  });
  it("cannot change completed or cancelled bookings", () => {
    expect(
      allowedActions({ status: "completed", pickupDate: future, userId: "u1" }, renter),
    ).toEqual([]);
    expect(
      allowedActions({ status: "cancelled", pickupDate: future, userId: "u1" }, renter),
    ).toEqual([]);
  });
});

describe("allowedActions: admin", () => {
  it("pending → confirm or cancel", () => {
    expect(allowedActions({ status: "pending", pickupDate: future }, admin)).toEqual([
      "confirm",
      "cancel",
    ]);
  });
  it("confirmed → complete only once the rental has started", () => {
    expect(allowedActions({ status: "confirmed", pickupDate: future }, admin)).toEqual(["cancel"]);
    expect(allowedActions({ status: "confirmed", pickupDate: today }, admin)).toEqual([
      "complete",
      "cancel",
    ]);
  });
  it("final states allow nothing", () => {
    expect(allowedActions({ status: "completed", pickupDate: past }, admin)).toEqual([]);
    expect(allowedActions({ status: "cancelled", pickupDate: past }, admin)).toEqual([]);
  });
});
