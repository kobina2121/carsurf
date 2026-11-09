import { isValidObjectId } from "mongoose";
import type { BookingStatus } from "@/lib/constants";
import { toISODate } from "@/lib/dates";
import { Booking, connectDB } from "@/lib/db";

/**
 * Booking status transitions (ROADMAP.md, Phase 5):
 *
 *   pending ──confirm──▶ confirmed ──complete──▶ completed
 *      │                     │
 *      └──────cancel─────────┴──▶ cancelled
 *
 * Each change is a single conditional update ("only if the status is still X"),
 * so two admins clicking at once can't, say, complete a booking that was just cancelled.
 */

export type BookingAction = "confirm" | "cancel" | "complete";
export type Actor = { role: "renter"; userId: string } | { role: "admin" };

export class TransitionError extends Error {}

const FROM: Record<BookingAction, BookingStatus[]> = {
  confirm: ["pending"],
  cancel: ["pending", "confirmed"],
  complete: ["confirmed"],
};

const TO: Record<BookingAction, BookingStatus> = {
  confirm: "confirmed",
  cancel: "cancelled",
  complete: "completed",
};

const todayISO = () => toISODate(new Date());

/** What an actor may do with a booking right now (drives which buttons are shown). */
export function allowedActions(
  booking: { status: BookingStatus; pickupDate: string; userId?: string },
  actor: Actor,
): BookingAction[] {
  const today = todayISO();
  if (actor.role === "renter") {
    // Renters can cancel their own upcoming bookings until the pickup date.
    const own = booking.userId === undefined || booking.userId === actor.userId;
    return own && FROM.cancel.includes(booking.status) && booking.pickupDate > today
      ? ["cancel"]
      : [];
  }
  const actions: BookingAction[] = [];
  if (FROM.confirm.includes(booking.status)) actions.push("confirm");
  // A rental can be completed once it has started.
  if (FROM.complete.includes(booking.status) && booking.pickupDate <= today) {
    actions.push("complete");
  }
  if (FROM.cancel.includes(booking.status)) actions.push("cancel");
  return actions;
}

export async function transitionBooking(
  bookingId: string,
  action: BookingAction,
  actor: Actor,
  reason = "",
): Promise<{ status: BookingStatus }> {
  if (!isValidObjectId(bookingId)) throw new TransitionError("Booking not found.");
  await connectDB();

  const booking = await Booking.findById(bookingId).lean();
  if (!booking) throw new TransitionError("Booking not found.");
  if (actor.role === "renter" && booking.userId.toString() !== actor.userId) {
    throw new TransitionError("Booking not found.");
  }

  const allowed = allowedActions(
    {
      status: booking.status as BookingStatus,
      pickupDate: toISODate(booking.pickupDate),
      userId: booking.userId.toString(),
    },
    actor,
  );
  if (!allowed.includes(action)) {
    throw new TransitionError(
      actor.role === "renter" && action === "cancel"
        ? "This booking can no longer be cancelled online. Please contact the rental company."
        : action === "complete" && booking.status === "confirmed"
          ? "A booking can be marked completed once its pickup date arrives."
          : `A ${booking.status} booking can't be ${TO[action]}.`,
    );
  }

  const now = new Date();
  const set: Record<string, unknown> = { status: TO[action] };
  if (action === "confirm") set.confirmedAt = now;
  if (action === "complete") set.completedAt = now;
  if (action === "cancel") {
    set.cancelledAt = now;
    set.cancelledBy = actor.role;
    set.cancelReason = reason.trim().slice(0, 300);
  }

  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: { $in: FROM[action] } },
    { $set: set },
    { returnDocument: "after" },
  ).lean();
  if (!updated) {
    throw new TransitionError(
      "This booking was just changed by someone else. Reload and try again.",
    );
  }
  return { status: updated.status as BookingStatus };
}
