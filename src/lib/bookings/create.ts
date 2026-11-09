import { randomInt } from "node:crypto";
import mongoose, { isValidObjectId } from "mongoose";
import { BLOCKING_BOOKING_STATUSES } from "@/lib/constants";
import { MAX_RENTAL_DAYS, parseDateRange, toISODate } from "@/lib/dates";
import { Booking, Car, Company, connectDB } from "@/lib/db";

/**
 * Booking rules (ROADMAP.md → "Booking rules"):
 * - A car can't have two pending/confirmed bookings whose [pickup, return) ranges overlap.
 *   Enforced inside a MongoDB transaction that first bumps `car.bookingVersion`, so two
 *   concurrent bookings of the same car write-conflict and run one after the other.
 * - Total = price per day × days, computed here (never trusted from the client).
 * - New bookings are `pending` and `pay_at_pickup`.
 *
 * No "server-only" import, so scripts and tests can call it directly.
 */

export type BookingErrorCode =
  "INVALID_DATES" | "PAST_DATES" | "TOO_LONG" | "CAR_NOT_FOUND" | "CAR_UNAVAILABLE" | "DATES_TAKEN";

export class BookingError extends Error {
  constructor(
    public code: BookingErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export const BOOKING_ERROR_MESSAGES: Record<BookingErrorCode, string> = {
  INVALID_DATES: "Pick a pickup date and a later return date.",
  PAST_DATES: "The pickup date can't be in the past.",
  TOO_LONG: `Bookings can be up to ${MAX_RENTAL_DAYS} days.`,
  CAR_NOT_FOUND: "This car is no longer listed.",
  CAR_UNAVAILABLE: "This car isn't taking bookings right now.",
  DATES_TAKEN: "Someone just booked this car for some of these dates. Please pick other dates.",
};

// No 0/O/1/I so references are easy to read out at the rental desk.
const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newReference() {
  let ref = "CS-";
  for (let i = 0; i < 6; i++) ref += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return ref;
}

export async function createBooking(input: {
  userId: string;
  carId: string;
  pickup: string; // YYYY-MM-DD
  return: string; // YYYY-MM-DD
}): Promise<{ id: string; reference: string }> {
  const range = parseDateRange(input.pickup, input.return);
  if (!range) {
    const p = Date.parse(input.pickup);
    const r = Date.parse(input.return);
    if (p && r && (r - p) / 86_400_000 > MAX_RENTAL_DAYS) {
      throw new BookingError("TOO_LONG", BOOKING_ERROR_MESSAGES.TOO_LONG);
    }
    throw new BookingError("INVALID_DATES", BOOKING_ERROR_MESSAGES.INVALID_DATES);
  }
  // Allow "today" in any time zone: the server's UTC date may already be tomorrow.
  const earliest = toISODate(new Date(Date.now() - 24 * 60 * 60 * 1000));
  if (input.pickup < earliest) {
    throw new BookingError("PAST_DATES", BOOKING_ERROR_MESSAGES.PAST_DATES);
  }
  if (!isValidObjectId(input.carId) || !isValidObjectId(input.userId)) {
    throw new BookingError("CAR_NOT_FOUND", BOOKING_ERROR_MESSAGES.CAR_NOT_FOUND);
  }

  await connectDB();
  const car = await Car.findById(input.carId).lean();
  if (!car) throw new BookingError("CAR_NOT_FOUND", BOOKING_ERROR_MESSAGES.CAR_NOT_FOUND);
  const company = await Company.findById(car.companyId).lean();
  if (!company || company.status !== "active" || !car.isAvailable) {
    throw new BookingError("CAR_UNAVAILABLE", BOOKING_ERROR_MESSAGES.CAR_UNAVAILABLE);
  }

  const cover = [...car.photos].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))[0];
  const doc = {
    carId: car._id,
    userId: new mongoose.Types.ObjectId(input.userId),
    companyId: company._id,
    pickupDate: range.pickup,
    returnDate: range.return,
    pickupLocation: company.address,
    returnLocation: company.address,
    days: range.days,
    pricePerDayCents: car.pricePerDayCents,
    totalCents: car.pricePerDayCents * range.days,
    carSnapshot: { make: car.make, model: car.model, year: car.year, photoUrl: cover?.url ?? "" },
    companySnapshot: { name: company.name, slug: company.slug },
    status: "pending" as const,
    paymentMethod: "pay_at_pickup" as const,
    paymentStatus: "unpaid" as const,
  };

  const session = await mongoose.startSession();
  try {
    let created: { id: string; reference: string } | null = null;
    // withTransaction retries automatically on write conflicts (TransientTransactionError).
    await session.withTransaction(async () => {
      const bumped = await Car.updateOne(
        { _id: car._id, isAvailable: true },
        { $inc: { bookingVersion: 1 } },
        { session },
      );
      if (bumped.matchedCount === 0) {
        throw new BookingError("CAR_UNAVAILABLE", BOOKING_ERROR_MESSAGES.CAR_UNAVAILABLE);
      }

      const clash = await Booking.exists({
        carId: car._id,
        status: { $in: BLOCKING_BOOKING_STATUSES },
        pickupDate: { $lt: range.return },
        returnDate: { $gt: range.pickup },
      }).session(session);
      if (clash) throw new BookingError("DATES_TAKEN", BOOKING_ERROR_MESSAGES.DATES_TAKEN);

      const [booking] = await Booking.create([{ ...doc, reference: newReference() }], {
        session,
      });
      created = { id: booking!._id.toString(), reference: booking!.reference };
    });
    return created!;
  } finally {
    await session.endSession();
  }
}
