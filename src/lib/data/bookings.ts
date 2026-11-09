import "server-only";
import { isValidObjectId } from "mongoose";
import { connection } from "next/server";
import { Booking, Company, Review, connectDB } from "@/lib/db";
import type { BookingStatus } from "@/lib/constants";
import { toISODate } from "@/lib/dates";

export type MyBooking = {
  id: string;
  reference: string;
  status: BookingStatus;
  pickupDate: string; // YYYY-MM-DD
  returnDate: string; // YYYY-MM-DD
  days: number;
  totalCents: number;
  pricePerDayCents: number;
  pickupLocation: string;
  car: { id: string; make: string; model: string; year: number; photoUrl: string };
  company: { name: string; slug: string };
  needsReview: boolean;
};

export type BookingTab = "upcoming" | "past" | "cancelled";

/**
 * The signed-in renter's bookings, split into tabs. Live data (never cached).
 * Upcoming: pending/confirmed that haven't ended. Past: completed, or ended.
 */
export async function getMyBookings(userId: string): Promise<Record<BookingTab, MyBooking[]>> {
  await connection();
  if (!isValidObjectId(userId)) return { upcoming: [], past: [], cancelled: [] };
  await connectDB();

  const bookings = await Booking.find({ userId }).sort({ pickupDate: 1 }).lean();
  const reviewed = new Set(
    (
      await Review.find({ bookingId: { $in: bookings.map((b) => b._id) } })
        .select("bookingId")
        .lean()
    ).map((r) => r.bookingId.toString()),
  );
  const today = toISODate(new Date());

  const rows = bookings.map((b): MyBooking => ({
    id: b._id.toString(),
    reference: b.reference,
    status: b.status as BookingStatus,
    pickupDate: toISODate(b.pickupDate),
    returnDate: toISODate(b.returnDate),
    days: b.days,
    totalCents: b.totalCents,
    pricePerDayCents: b.pricePerDayCents,
    pickupLocation: b.pickupLocation,
    car: {
      id: b.carId.toString(),
      make: b.carSnapshot?.make ?? "Car",
      model: b.carSnapshot?.model ?? "",
      year: b.carSnapshot?.year ?? 0,
      photoUrl: b.carSnapshot?.photoUrl ?? "",
    },
    company: { name: b.companySnapshot?.name ?? "", slug: b.companySnapshot?.slug ?? "" },
    needsReview: b.status === "completed" && !reviewed.has(b._id.toString()),
  }));

  const upcoming = rows.filter(
    (b) => (b.status === "pending" || b.status === "confirmed") && b.returnDate > today,
  );
  const cancelled = rows.filter((b) => b.status === "cancelled").reverse();
  const past = rows.filter((b) => b.status !== "cancelled" && !upcoming.includes(b)).reverse();

  return { upcoming, past, cancelled };
}

export type BookingDetails = MyBooking & {
  returnLocation: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  cancelReason: string;
  cancelledBy: string;
  ownerId: string;
  review: { rating: number; comment: string; hidden: boolean } | null;
  company: MyBooking["company"] & { phone: string; email: string };
};

/** One booking, only if it belongs to `userId` (admins may see any). Live data. */
export async function getBookingForUser(
  id: string,
  user: { id: string; role: string },
): Promise<BookingDetails | null> {
  await connection();
  if (!isValidObjectId(id)) return null;
  await connectDB();
  const b = await Booking.findById(id).lean();
  if (!b) return null;
  if (user.role !== "admin" && b.userId.toString() !== user.id) return null;
  const [company, review] = await Promise.all([
    Company.findById(b.companyId).select("phone email").lean(),
    Review.findOne({ bookingId: b._id }).select("rating comment hidden").lean(),
  ]);

  return {
    id: b._id.toString(),
    reference: b.reference,
    status: b.status as BookingStatus,
    pickupDate: toISODate(b.pickupDate),
    returnDate: toISODate(b.returnDate),
    days: b.days,
    totalCents: b.totalCents,
    pricePerDayCents: b.pricePerDayCents,
    pickupLocation: b.pickupLocation,
    returnLocation: b.returnLocation,
    paymentMethod: b.paymentMethod ?? "pay_at_pickup",
    paymentStatus: b.paymentStatus ?? "unpaid",
    createdAt: (b.createdAt ?? new Date()).toISOString(),
    cancelReason: b.cancelReason ?? "",
    cancelledBy: b.cancelledBy ?? "",
    ownerId: b.userId.toString(),
    needsReview: b.status === "completed" && !review,
    review: review
      ? { rating: review.rating, comment: review.comment ?? "", hidden: !!review.hidden }
      : null,
    car: {
      id: b.carId.toString(),
      make: b.carSnapshot?.make ?? "Car",
      model: b.carSnapshot?.model ?? "",
      year: b.carSnapshot?.year ?? 0,
      photoUrl: b.carSnapshot?.photoUrl ?? "",
    },
    company: {
      name: b.companySnapshot?.name ?? "",
      slug: b.companySnapshot?.slug ?? "",
      phone: company?.phone ?? "",
      email: company?.email ?? "",
    },
  };
}
