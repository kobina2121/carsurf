"use server";

import { isValidObjectId } from "mongoose";
import { updateTag } from "next/cache";
import { getCurrentUser, requireAdmin } from "@/lib/auth/session";
import { CATALOG_TAGS } from "@/lib/data/catalog";
import { Review, connectDB } from "@/lib/db";
import { ReviewError, createReview, refreshCompanyRating } from "@/lib/reviews";

export async function submitReview(input: {
  bookingId: string;
  rating: number;
  comment: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please log in again." };
  try {
    await createReview({ userId: user.id, ...input });
    updateTag(CATALOG_TAGS.reviews);
    updateTag(CATALOG_TAGS.companies);
    return { ok: true };
  } catch (error) {
    if (error instanceof ReviewError) return { ok: false, error: error.message };
    console.error("Review failed", error);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

/** Admin moderation: hide or show a review (hidden reviews don't count in the rating). */
export async function setReviewHidden(reviewId: string, hidden: boolean) {
  await requireAdmin();
  if (!isValidObjectId(reviewId)) return;
  await connectDB();
  const review = await Review.findByIdAndUpdate(reviewId, { hidden }).lean();
  if (review) await refreshCompanyRating(review.companyId);
  updateTag(CATALOG_TAGS.reviews);
  updateTag(CATALOG_TAGS.companies);
}
