import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { COMPANY_STATUSES } from "@/lib/constants";

const companySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    logoUrl: { type: String, default: "" },
    description: { type: String, default: "", maxlength: 2000 },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    phone: { type: String, default: "" },
    email: { type: String, default: "", lowercase: true, trim: true },
    website: { type: String, default: "" },
    status: { type: String, enum: COMPANY_STATUSES, default: "inactive", required: true },
    featured: { type: Boolean, default: false },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

companySchema.index({ status: 1, city: 1 });
companySchema.index({ status: 1, featured: 1 });

export type CompanyDoc = InferSchemaType<typeof companySchema>;

export const Company: Model<CompanyDoc> =
  (models.Company as Model<CompanyDoc>) || model("Company", companySchema);
