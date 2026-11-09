import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { CAR_TYPES, TRANSMISSIONS } from "@/lib/constants";

const photoSchema = new Schema(
  {
    url: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { _id: false },
);

const carSchema = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true, index: true },
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, required: true, min: 1990, max: 2100 },
    type: { type: String, enum: CAR_TYPES, required: true },
    transmission: { type: String, enum: TRANSMISSIONS, required: true },
    seats: { type: Number, required: true, min: 1, max: 20 },
    pricePerDayCents: { type: Number, required: true, min: 0 },
    description: { type: String, default: "", maxlength: 2000 },
    isAvailable: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    photos: { type: [photoSchema], default: [] },
    // Bumped inside every booking transaction for this car, so concurrent bookings
    // of the same car write-conflict and run one after the other.
    bookingVersion: { type: Number, default: 0 },
  },
  { timestamps: true },
);

carSchema.index({ type: 1, transmission: 1, seats: 1, pricePerDayCents: 1 });
carSchema.index({ featured: 1, isAvailable: 1 });

export type CarDoc = InferSchemaType<typeof carSchema>;

export const Car: Model<CarDoc> = (models.Car as Model<CarDoc>) || model("Car", carSchema);
