import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { ROLES } from "@/lib/constants";

/**
 * Read model for Better Auth's `user` collection.
 *
 * Better Auth owns this collection: create users, change passwords, set roles and ban
 * users through `auth.api` (see src/lib/auth), never by writing here directly.
 * This model exists so the app can query and join users (admin lists, bookings).
 * Passwords live in Better Auth's `account` collection, not here.
 */
const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    emailVerified: { type: Boolean, default: false },
    image: { type: String },
    // Added by the Better Auth admin plugin.
    role: { type: String, enum: ROLES, default: "user" },
    banned: { type: Boolean, default: false },
    banReason: { type: String },
    banExpires: { type: Date },
    createdAt: { type: Date },
    updatedAt: { type: Date },
  },
  { collection: "user", strict: false, versionKey: false, autoIndex: false },
);

export type UserDoc = InferSchemaType<typeof userSchema>;

export const User: Model<UserDoc> = (models.User as Model<UserDoc>) || model("User", userSchema);
