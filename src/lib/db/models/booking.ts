import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { BOOKING_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from "@/lib/constants";

const bookingSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true },
    carId: { type: Schema.Types.ObjectId, ref: "Car", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true, index: true },
    // Calendar dates stored as UTC midnight. Range is half-open: [pickupDate, returnDate).
    pickupDate: { type: Date, required: true },
    returnDate: { type: Date, required: true },
    pickupLocation: { type: String, required: true },
    returnLocation: { type: String, required: true },
    days: { type: Number, required: true, min: 1 },
    pricePerDayCents: { type: Number, required: true, min: 0 },
    totalCents: { type: Number, required: true, min: 0 },
    // Copies kept so booking history stays readable if the car or company is edited later.
    carSnapshot: {
      make: { type: String, required: true },
      model: { type: String, required: true },
      year: { type: Number, required: true },
      photoUrl: { type: String, default: "" },
    },
    companySnapshot: {
      name: { type: String, required: true },
      slug: { type: String, required: true },
    },
    status: { type: String, enum: BOOKING_STATUSES, default: "pending", required: true },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: "pay_at_pickup" },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "unpaid" },
    cancelReason: { type: String, default: "" },
    cancelledBy: { type: String, enum: ["renter", "admin"] },
    cancelledAt: { type: Date },
    confirmedAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true },
);

// Overlap checks: find blocking bookings for a car in a date range.
bookingSchema.index({ carId: 1, status: 1, pickupDate: 1, returnDate: 1 });
// My Bookings.
bookingSchema.index({ userId: 1, pickupDate: -1 });
// Admin booking list.
bookingSchema.index({ status: 1, createdAt: -1 });

export type BookingDoc = InferSchemaType<typeof bookingSchema>;

export const Booking: Model<BookingDoc> =
  (models.Booking as Model<BookingDoc>) || model("Booking", bookingSchema);
