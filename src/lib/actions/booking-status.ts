"use server";

import { updateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { TransitionError, transitionBooking, type BookingAction } from "@/lib/bookings/status";
import { CATALOG_TAGS } from "@/lib/data/catalog";

export type StatusResult = { ok: true } | { ok: false; error: string };

const ACTIONS: BookingAction[] = ["confirm", "cancel", "complete"];

async function run(
  bookingId: string,
  action: BookingAction,
  asAdmin: boolean,
  reason?: string,
): Promise<StatusResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please log in again." };
  if (asAdmin && user.role !== "admin") return { ok: false, error: "Not allowed." };
  if (!ACTIONS.includes(action)) return { ok: false, error: "Unknown action." };

  try {
    await transitionBooking(
      String(bookingId),
      action,
      asAdmin ? { role: "admin" } : { role: "renter", userId: user.id },
      String(reason ?? ""),
    );
    // Cancelling frees the dates again on car pages and in search.
    updateTag(CATALOG_TAGS.bookings);
    return { ok: true };
  } catch (error) {
    if (error instanceof TransitionError) return { ok: false, error: error.message };
    console.error("Booking status change failed", error);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

/** Renter cancels their own upcoming booking. */
export async function cancelMyBooking(bookingId: string, reason?: string) {
  return run(bookingId, "cancel", false, reason);
}

/** Admin confirms, cancels or completes any booking. */
export async function adminUpdateBooking(
  bookingId: string,
  action: BookingAction,
  reason?: string,
) {
  return run(bookingId, action, true, reason);
}
