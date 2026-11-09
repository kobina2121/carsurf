"use server";

import { isValidObjectId } from "mongoose";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { BLOCKING_BOOKING_STATUSES, type CompanyStatus } from "@/lib/constants";
import { CATALOG_TAGS } from "@/lib/data/catalog";
import { Booking, Car, Company, connectDB } from "@/lib/db";
import { deleteImages } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import { companySchema, fieldErrors, formDataToObject } from "@/lib/validation/catalog";
import type { FormState } from "./types";

function refreshCatalog() {
  updateTag(CATALOG_TAGS.companies);
  updateTag(CATALOG_TAGS.cars);
}

async function uniqueSlug(base: string, excludeId?: string) {
  const root = slugify(base) || "company";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? root : `${root}-${n}`;
    const taken = await Company.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) });
    if (!taken) return slug;
  }
}

/** Create (no `id`) or update a company. */
export async function saveCompany(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  if (id && !isValidObjectId(id)) return { error: "Company not found." };

  const parsed = companySchema.safeParse(formDataToObject(form));
  if (!parsed.success) {
    return { error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const data = parsed.data;

  await connectDB();
  let savedId = id;

  if (id) {
    const existing = await Company.findById(id).select("slug logoUrl").lean();
    if (!existing) return { error: "Company not found." };
    if (data.slug && data.slug !== existing.slug) {
      if (await Company.exists({ slug: data.slug, _id: { $ne: id } })) {
        return { fieldErrors: { slug: "Another company already uses this address." } };
      }
    }
    await Company.updateOne({ _id: id }, { ...data, slug: data.slug || existing.slug });
    if (existing.logoUrl && existing.logoUrl !== data.logoUrl) {
      await deleteImages([existing.logoUrl]);
    }
  } else {
    if (data.slug && (await Company.exists({ slug: data.slug }))) {
      return { fieldErrors: { slug: "Another company already uses this address." } };
    }
    const company = await Company.create({
      ...data,
      slug: data.slug || (await uniqueSlug(data.name)),
    });
    savedId = company._id.toString();
  }

  refreshCatalog();
  redirect(`/admin/companies/${savedId}?saved=1`);
}

export async function setCompanyStatus(id: string, status: CompanyStatus) {
  await requireAdmin();
  if (!isValidObjectId(id)) return;
  await connectDB();
  await Company.updateOne({ _id: id }, { status });
  refreshCatalog();
}

/**
 * Deletes a company and its cars. Blocked while the company has any bookings,
 * because bookings are the business record: deactivate the company instead.
 */
export async function deleteCompany(id: string, _prev: FormState): Promise<FormState> {
  await requireAdmin();
  if (!isValidObjectId(id)) return { error: "Company not found." };
  await connectDB();

  const company = await Company.findById(id).select("logoUrl").lean();
  if (!company) return { error: "Company not found." };

  const bookings = await Booking.countDocuments({ companyId: id });
  if (bookings > 0) {
    const upcoming = await Booking.countDocuments({
      companyId: id,
      status: { $in: BLOCKING_BOOKING_STATUSES },
    });
    return {
      error:
        `This company has ${bookings} booking${bookings === 1 ? "" : "s"}` +
        (upcoming ? ` (${upcoming} pending or confirmed)` : "") +
        ", so it can't be deleted. Set it to inactive to hide it from renters.",
    };
  }

  const cars = await Car.find({ companyId: id }).select("photos").lean();
  await Car.deleteMany({ companyId: id });
  await Company.deleteOne({ _id: id });
  await deleteImages([company.logoUrl, ...cars.flatMap((c) => c.photos.map((p) => p.url))]);

  refreshCatalog();
  redirect("/admin/companies?deleted=1");
}
