"use server";

import { startOfDay } from "date-fns";
import { isValidObjectId } from "mongoose";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { BLOCKING_BOOKING_STATUSES } from "@/lib/constants";
import { CATALOG_TAGS } from "@/lib/data/catalog";
import { Booking, Car, Company, connectDB } from "@/lib/db";
import { deleteImages } from "@/lib/storage";
import { carSchema, fieldErrors, formDataToObject } from "@/lib/validation/catalog";
import type { FormState } from "./types";

function refreshCatalog() {
  updateTag(CATALOG_TAGS.cars);
}

/** Create (no `id`) or update a car. */
export async function saveCar(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  if (id && !isValidObjectId(id)) return { error: "Car not found." };

  const parsed = carSchema.safeParse(formDataToObject(form, ["photos"]));
  if (!parsed.success) {
    return { error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const { pricePerDay, photos, ...data } = parsed.data;

  await connectDB();
  if (!(await Company.exists({ _id: data.companyId }))) {
    return { fieldErrors: { companyId: "Choose a company." } };
  }

  const doc = {
    ...data,
    pricePerDayCents: Math.round(pricePerDay * 100),
    photos: photos.map((url, order) => ({ url, order })),
  };

  let savedId = id;
  if (id) {
    const existing = await Car.findById(id).select("photos").lean();
    if (!existing) return { error: "Car not found." };
    await Car.updateOne({ _id: id }, doc);
    const removed = existing.photos.map((p) => p.url).filter((url) => !photos.includes(url));
    await deleteImages(removed);
  } else {
    const car = await Car.create(doc);
    savedId = car._id.toString();
  }

  refreshCatalog();
  redirect(`/admin/cars/${savedId}?saved=1`);
}

export async function setCarAvailability(id: string, isAvailable: boolean) {
  await requireAdmin();
  if (!isValidObjectId(id)) return;
  await connectDB();
  await Car.updateOne({ _id: id }, { isAvailable });
  refreshCatalog();
}

/**
 * Deletes a car. Blocked while it has pending or confirmed bookings that haven't ended;
 * past bookings keep a snapshot of the car, so they stay readable.
 */
export async function deleteCar(id: string, _prev: FormState): Promise<FormState> {
  await requireAdmin();
  if (!isValidObjectId(id)) return { error: "Car not found." };
  await connectDB();

  const car = await Car.findById(id).select("photos companyId").lean();
  if (!car) return { error: "Car not found." };

  const upcoming = await Booking.countDocuments({
    carId: id,
    status: { $in: BLOCKING_BOOKING_STATUSES },
    returnDate: { $gt: startOfDay(new Date()) },
  });
  if (upcoming > 0) {
    return {
      error: `This car has ${upcoming} upcoming booking${upcoming === 1 ? "" : "s"}. Cancel ${upcoming === 1 ? "it" : "them"} first, or mark the car unavailable to stop new bookings.`,
    };
  }

  await Car.deleteOne({ _id: id });
  await deleteImages(car.photos.map((p) => p.url));

  refreshCatalog();
  redirect(`/admin/companies/${car.companyId.toString()}?carDeleted=1`);
}
