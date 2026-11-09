/**
 * Checks the booking status rules:
 * renter can cancel own upcoming booking only; admin can confirm/complete/cancel;
 * invalid transitions are refused; cancelling frees the dates.
 *
 *   npm run test:status
 */
import mongoose from "mongoose";
import { createBooking } from "../src/lib/bookings/create";
import { TransitionError, transitionBooking } from "../src/lib/bookings/status";
import { Booking, Car, Company, connectDB } from "../src/lib/db";
import { addDaysISO, toISODate } from "../src/lib/dates";

let failures = 0;
async function expect(label: string, fn: () => Promise<unknown>, shouldPass: boolean) {
  try {
    await fn();
    console.log(`${shouldPass ? "ok  " : "FAIL"} ${label}${shouldPass ? "" : " (was allowed)"}`);
    if (!shouldPass) failures++;
  } catch (e) {
    const known = e instanceof TransitionError;
    const good = !shouldPass && known;
    console.log(
      `${good ? "ok  " : "FAIL"} ${label}${good ? ` → refused: ${(e as Error).message}` : ` → ${e}`}`,
    );
    if (!good) failures++;
  }
}

async function main() {
  await connectDB();
  const company = await Company.findOne({ status: "active" }).lean();
  const car = await Car.findOne({ companyId: company!._id, isAvailable: true })
    .sort({ _id: -1 })
    .lean();
  const users = await mongoose.connection
    .db!.collection("user")
    .find({ role: "user" })
    .limit(2)
    .toArray();
  const [alice, bob] = users.map((u) => u._id.toString());
  const carId = car!._id.toString();
  const start = addDaysISO(toISODate(new Date()), 250);
  const renter = (id: string) => ({ role: "renter" as const, userId: id! });
  const admin = { role: "admin" as const };

  const b1 = await createBooking({
    userId: alice!,
    carId,
    pickup: start,
    return: addDaysISO(start, 2),
  });
  await expect(
    "other renter cannot cancel",
    () => transitionBooking(b1.id, "cancel", renter(bob!)),
    false,
  );
  await expect(
    "renter cannot confirm",
    () => transitionBooking(b1.id, "confirm", renter(alice!)),
    false,
  );
  await expect(
    "admin cannot complete a pending booking",
    () => transitionBooking(b1.id, "complete", admin),
    false,
  );
  await expect("admin confirms", () => transitionBooking(b1.id, "confirm", admin), true);
  await expect(
    "admin cannot confirm twice",
    () => transitionBooking(b1.id, "confirm", admin),
    false,
  );
  await expect(
    "complete only after pickup date",
    () => transitionBooking(b1.id, "complete", admin),
    false,
  );
  await expect(
    "renter cancels own confirmed upcoming booking",
    () => transitionBooking(b1.id, "cancel", renter(alice!), "Plans changed"),
    true,
  );
  await expect("cannot cancel twice", () => transitionBooking(b1.id, "cancel", admin), false);
  await expect(
    "cancelled dates can be booked again",
    () => createBooking({ userId: bob!, carId, pickup: start, return: addDaysISO(start, 2) }),
    true,
  );

  // A rental that already started: renter can't cancel, admin can complete.
  const started = await Booking.create({
    reference: "CS-TEST" + Date.now().toString(36).slice(-3).toUpperCase(),
    carId: car!._id,
    userId: new mongoose.Types.ObjectId(alice),
    companyId: company!._id,
    pickupDate: new Date(toISODate(new Date()) + "T00:00:00Z"),
    returnDate: new Date(addDaysISO(toISODate(new Date()), 400) + "T00:00:00Z"),
    pickupLocation: "x",
    returnLocation: "x",
    days: 1,
    pricePerDayCents: 100,
    totalCents: 100,
    carSnapshot: { make: "T", model: "T", year: 2024 },
    companySnapshot: { name: "T", slug: "t" },
    status: "confirmed",
  });
  await expect(
    "renter cannot cancel on/after pickup date",
    () => transitionBooking(started.id, "cancel", renter(alice!)),
    false,
  );
  await expect(
    "admin completes a started rental",
    () => transitionBooking(started.id, "complete", admin),
    true,
  );

  await Booking.deleteMany({
    carId: car!._id,
    pickupDate: { $gte: new Date(start + "T00:00:00Z") },
  });
  await Booking.deleteOne({ _id: started._id });
  console.log(failures ? `${failures} FAILED` : "PASS");
  process.exit(failures ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
