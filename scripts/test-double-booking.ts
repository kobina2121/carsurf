/**
 * Proves the "no double-booking" rule under concurrency:
 * fires many simultaneous bookings for the same car and overlapping dates,
 * and expects exactly one to succeed. Cleans up after itself.
 *
 *   npm run test:booking
 */
import mongoose from "mongoose";
import { BookingError, createBooking } from "../src/lib/bookings/create";
import { Booking, Car, Company, connectDB } from "../src/lib/db";
import { addDaysISO, toISODate } from "../src/lib/dates";

async function main() {
  await connectDB();
  const company = await Company.findOne({ status: "active" }).lean();
  const car = await Car.findOne({ companyId: company!._id, isAvailable: true }).lean();
  const users = await mongoose.connection
    .db!.collection("user")
    .find({ role: "user" })
    .limit(5)
    .toArray();
  if (!car || users.length < 2) throw new Error("Run `npm run seed` first.");

  // A window far in the future with no existing bookings.
  const pickup = addDaysISO(toISODate(new Date()), 300);
  const ret = addDaysISO(pickup, 3);
  const overlapping = addDaysISO(pickup, 2); // overlaps by one night

  const attempts = 12;
  const results = await Promise.allSettled(
    Array.from({ length: attempts }, (_, i) =>
      createBooking({
        userId: users[i % users.length]!._id.toString(),
        carId: car._id.toString(),
        pickup: i % 2 ? overlapping : pickup,
        return: i % 2 ? addDaysISO(overlapping, 2) : ret,
      }),
    ),
  );

  const ok = results.filter((r) => r.status === "fulfilled");
  const taken = results.filter(
    (r) =>
      r.status === "rejected" &&
      r.reason instanceof BookingError &&
      r.reason.code === "DATES_TAKEN",
  );
  const other = results.filter((r) => r.status === "rejected" && !taken.includes(r));

  // Back-to-back is allowed: returning on day 3 frees the car for pickup that same day.
  const backToBack = await createBooking({
    userId: users[0]!._id.toString(),
    carId: car._id.toString(),
    pickup: addDaysISO(pickup, 5),
    return: addDaysISO(pickup, 7),
  });
  const backToBack2 = await createBooking({
    userId: users[1]!._id.toString(),
    carId: car._id.toString(),
    pickup: addDaysISO(pickup, 7),
    return: addDaysISO(pickup, 8),
  });

  // Clean up everything this test created.
  await Booking.deleteMany({
    carId: car._id,
    pickupDate: { $gte: new Date(pickup + "T00:00:00Z") },
  });

  console.log(
    `${attempts} concurrent overlapping attempts → ${ok.length} booked, ${taken.length} rejected as DATES_TAKEN, ${other.length} other errors`,
  );
  for (const r of other) console.log("  unexpected:", (r as PromiseRejectedResult).reason);
  console.log(
    `back-to-back bookings (return day = next pickup day): ${backToBack.reference}, ${backToBack2.reference} → both allowed`,
  );
  const pass = ok.length === 1 && taken.length === attempts - 1 && other.length === 0;
  console.log(pass ? "PASS" : "FAIL");
  process.exit(pass ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
