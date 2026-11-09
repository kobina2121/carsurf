"use server";

import { isValidObjectId } from "mongoose";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { CATALOG_TAGS } from "@/lib/data/catalog";
import { Company, CompanyApplication, connectDB } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { applicationSchema, fieldErrors, formDataToObject } from "@/lib/validation/catalog";
import type { FormState } from "./types";

/** Public "List your company" form. */
export async function submitApplication(
  _prev: FormState & { sent?: boolean },
  form: FormData,
): Promise<FormState & { sent?: boolean }> {
  // Honeypot: real people never see or fill this field; bots usually do.
  if (String(form.get("fax") ?? "").trim()) return { sent: true };

  const parsed = applicationSchema.safeParse(formDataToObject(form));
  if (!parsed.success) {
    return { error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const data = parsed.data;

  await connectDB();
  // Simple rate limit: 3 applications per email per day.
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recent = await CompanyApplication.countDocuments({
    email: data.email.toLowerCase(),
    createdAt: { $gte: since },
  });
  if (recent >= 3) {
    return { error: "We've already received your application. We'll be in touch soon." };
  }

  await CompanyApplication.create(data);
  return { sent: true };
}

/**
 * Approve: creates the company as INACTIVE, prefilled from the application, so the
 * admin can add a logo and cars before switching it to active.
 */
export async function approveApplication(id: string, _prev: FormState): Promise<FormState> {
  const admin = await requireAdmin();
  if (!isValidObjectId(id)) return { error: "Application not found." };
  await connectDB();

  const app = await CompanyApplication.findById(id).lean();
  if (!app) return { error: "Application not found." };
  if (app.status !== "pending") return { error: `This application was already ${app.status}.` };

  const root = slugify(app.companyName) || "company";
  let slug = root;
  for (let n = 2; await Company.exists({ slug }); n++) slug = `${root}-${n}`;

  const company = await Company.create({
    slug,
    name: app.companyName,
    description: app.description ?? "",
    address: app.address,
    city: app.city,
    phone: app.phone,
    email: app.email,
    website: app.website ?? "",
    logoUrl: app.logoUrl ?? "",
    status: "inactive",
  });

  const updated = await CompanyApplication.updateOne(
    { _id: id, status: "pending" },
    {
      status: "approved",
      reviewedBy: admin.id,
      reviewedAt: new Date(),
      companyId: company._id,
    },
  );
  if (updated.modifiedCount === 0) {
    await Company.deleteOne({ _id: company._id });
    return { error: "This application was just reviewed by someone else." };
  }

  updateTag(CATALOG_TAGS.companies);
  redirect(`/admin/companies/${company._id.toString()}?approved=1`);
}

export async function rejectApplication(
  id: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const admin = await requireAdmin();
  if (!isValidObjectId(id)) return { error: "Application not found." };
  await connectDB();
  const note = String(form.get("note") ?? "")
    .trim()
    .slice(0, 500);
  const updated = await CompanyApplication.updateOne(
    { _id: id, status: "pending" },
    { status: "rejected", adminNote: note, reviewedBy: admin.id, reviewedAt: new Date() },
  );
  if (updated.modifiedCount === 0) return { error: "This application was already reviewed." };
  redirect("/admin/applications?rejected=1");
}
