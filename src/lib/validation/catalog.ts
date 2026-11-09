import { z } from "zod";
import { CAR_TYPES, COMPANY_STATUSES, TRANSMISSIONS } from "@/lib/constants";

/** Only images from our own storage (local dev uploads or Vercel Blob). */
const imageUrl = z
  .string()
  .trim()
  .refine(
    (u) =>
      /^\/uploads\/(companies|cars)\/[\w-]+\.webp$/.test(u) ||
      /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/(companies|cars)\/[\w-]+\.webp$/.test(
        u,
      ),
    "Upload the image again.",
  );

const optionalText = (max: number) => z.string().trim().max(max).default("");
const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal("")])
  .optional()
  .transform((v) => v === "on" || v === "true");

export const companySchema = z.object({
  name: z.string().trim().min(2, "Enter the company name.").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(80)
    .regex(/^[a-z0-9-]*$/, "Use lowercase letters, numbers and dashes only.")
    .default(""),
  description: optionalText(2000),
  address: z.string().trim().min(3, "Enter the street address.").max(200),
  city: z.string().trim().min(2, "Enter the city.").max(80),
  phone: optionalText(40),
  email: z.union([z.literal(""), z.email("Enter a valid email.")]).default(""),
  website: z
    .union([
      z.literal(""),
      z.url({ protocol: /^https?$/, error: "Enter a full URL, like https://…" }),
    ])
    .default(""),
  status: z.enum(COMPANY_STATUSES),
  featured: checkbox,
  logoUrl: z.union([z.literal(""), imageUrl]).default(""),
});
export type CompanyInput = z.infer<typeof companySchema>;

const currentYear = new Date().getFullYear();

export const carSchema = z.object({
  companyId: z.string().regex(/^[a-f0-9]{24}$/, "Choose a company."),
  make: z.string().trim().min(1, "Enter the make.").max(60),
  model: z.string().trim().min(1, "Enter the model.").max(60),
  year: z.coerce
    .number({ error: "Enter the year." })
    .int()
    .min(1990, "Year must be 1990 or later.")
    .max(currentYear + 1, `Year can't be after ${currentYear + 1}.`),
  type: z.enum(CAR_TYPES, { error: "Choose a car type." }),
  transmission: z.enum(TRANSMISSIONS, { error: "Choose a transmission." }),
  seats: z.coerce.number({ error: "Enter the seats." }).int().min(1).max(20),
  pricePerDay: z.coerce
    .number({ error: "Enter the price per day." })
    .positive("Price must be more than 0.")
    .max(10_000),
  description: optionalText(2000),
  isAvailable: checkbox,
  featured: checkbox,
  photos: z.array(imageUrl).max(12, "Up to 12 photos."),
});
export type CarInput = z.infer<typeof carSchema>;

/** FormData → plain object; keys listed in `arrays` keep every value. */
export function formDataToObject(form: FormData, arrays: string[] = []) {
  const out: Record<string, unknown> = {};
  for (const key of new Set(form.keys())) {
    if (key.startsWith("$ACTION")) continue;
    out[key] = arrays.includes(key) ? form.getAll(key).map(String) : String(form.get(key) ?? "");
  }
  for (const key of arrays) out[key] ??= [];
  return out;
}

/** First error message per field, for showing under inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

export const applicationSchema = z.object({
  companyName: z.string().trim().min(2, "Enter your company name.").max(120),
  contactName: z.string().trim().min(2, "Enter your name.").max(100),
  email: z.email("Enter a valid email."),
  phone: z.string().trim().min(5, "Enter a phone number.").max(40),
  city: z.string().trim().min(2, "Enter the city.").max(80),
  address: z.string().trim().min(3, "Enter the street address.").max(200),
  fleetSize: z.coerce
    .number({ error: "Enter how many cars you have." })
    .int("Enter a whole number.")
    .min(1, "At least 1 car.")
    .max(10_000),
  website: z
    .union([
      z.literal(""),
      z.url({ protocol: /^https?$/, error: "Enter a full URL, like https://…" }),
    ])
    .default(""),
  description: z.string().trim().max(2000).default(""),
});
export type ApplicationInput = z.infer<typeof applicationSchema>;
