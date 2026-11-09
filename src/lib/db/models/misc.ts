import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { APPLICATION_STATUSES } from "@/lib/constants";

// ---------- Company applications ("List your company" form) ----------

const companyApplicationSchema = new Schema(
  {
    companyName: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    fleetSize: { type: Number, min: 0 },
    website: { type: String, default: "" },
    description: { type: String, default: "", maxlength: 2000 },
    logoUrl: { type: String, default: "" },
    status: { type: String, enum: APPLICATION_STATUSES, default: "pending", index: true },
    adminNote: { type: String, default: "" },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
    companyId: { type: Schema.Types.ObjectId, ref: "Company" },
  },
  { timestamps: true },
);

export type CompanyApplicationDoc = InferSchemaType<typeof companyApplicationSchema>;
export const CompanyApplication: Model<CompanyApplicationDoc> =
  (models.CompanyApplication as Model<CompanyApplicationDoc>) ||
  model("CompanyApplication", companyApplicationSchema);

// ---------- Reviews (one per completed booking) ----------

const reviewSchema = new Schema(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: "Booking", required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "", maxlength: 2000 },
    hidden: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type ReviewDoc = InferSchemaType<typeof reviewSchema>;
export const Review: Model<ReviewDoc> =
  (models.Review as Model<ReviewDoc>) || model("Review", reviewSchema);
