"use server";

import { updateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { BookingError, createBooking } from "@/lib/bookings/create";
import { CATALOG_TAGS } from "@/lib/data/catalog";

export type CreateBookingResult =
  | { ok: true; id: string; reference: string }
  | { ok: false; error: string; code?: string; needsLogin?: boolean };

/** Books a car for the logged-in renter. Called from the car page's booking panel. */
export async function bookCar(input: {
  carId: string;
  pickup: string;
  return: string;
}): Promise<CreateBookingResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, needsLogin: true, error: "Log in to book this car." };

  try {
    const booking = await createBooking({
      userId: user.id,
      carId: String(input.carId),
      pickup: String(input.pickup),
      return: String(input.return),
    });
    // Search results, car pages and availability calendars now show these dates as taken.
    updateTag(CATALOG_TAGS.bookings);
    return { ok: true, ...booking };
  } catch (error) {
    if (error instanceof BookingError) {
      if (error.code === "DATES_TAKEN") updateTag(CATALOG_TAGS.bookings);
      return { ok: false, error: error.message, code: error.code };
    }
    console.error("Booking failed", error);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
