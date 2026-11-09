import mongoose, { isValidObjectId } from "mongoose";
import { Booking, Company, Review, connectDB } from "@/lib/db";

export class ReviewError extends Error {}

/** Recomputes a company's average rating and count from its visible reviews. */
export async function refreshCompanyRating(companyId: mongoose.Types.ObjectId | string) {
  const id = new mongoose.Types.ObjectId(String(companyId));
  const [agg] = await Review.aggregate<{ avg: number; count: number }>([
    { $match: { companyId: id, hidden: false } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Company.updateOne(
    { _id: id },
    {
      ratingAvg: agg ? Math.round(agg.avg * 10) / 10 : 0,
      ratingCount: agg?.count ?? 0,
    },
  );
}

/** One review per completed booking, by the renter who made it. */
export async function createReview(input: {
  userId: string;
  bookingId: string;
  rating: number;
  comment: string;
}) {
  if (!isValidObjectId(input.bookingId)) throw new ReviewError("Booking not found.");
  const rating = Math.round(Number(input.rating));
  if (!(rating >= 1 && rating <= 5)) throw new ReviewError("Choose 1 to 5 stars.");

  await connectDB();
  const booking = await Booking.findById(input.bookingId).lean();
  if (!booking || booking.userId.toString() !== input.userId) {
    throw new ReviewError("Booking not found.");
  }
  if (booking.status !== "completed") {
    throw new ReviewError("You can review a company after your rental is completed.");
  }
  try {
    await Review.create({
      bookingId: booking._id,
      userId: booking.userId,
      companyId: booking.companyId,
      rating,
      comment: String(input.comment ?? "")
        .trim()
        .slice(0, 1000),
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      throw new ReviewError("You've already reviewed this rental.");
    }
    throw error;
  }
  await refreshCompanyRating(booking.companyId);
}
