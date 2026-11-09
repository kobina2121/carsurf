// Shared enums used by models, validation and UI (safe to import on the client).

// Better Auth admin plugin roles. "user" is a renter.
export const ROLES = ["user", "admin"] as const;
export type Role = (typeof ROLES)[number];
export const ROLE_LABELS: Record<Role, string> = { user: "Renter", admin: "Admin" };

export const CAR_TYPES = [
  "sedan",
  "suv",
  "hatchback",
  "van",
  "truck",
  "convertible",
  "coupe",
  "wagon",
] as const;
export type CarType = (typeof CAR_TYPES)[number];

export const TRANSMISSIONS = ["automatic", "manual"] as const;
export type Transmission = (typeof TRANSMISSIONS)[number];

export const COMPANY_STATUSES = ["active", "inactive"] as const;
export type CompanyStatus = (typeof COMPANY_STATUSES)[number];

export const APPLICATION_STATUSES = ["pending", "approved", "rejected"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const BOOKING_STATUSES = ["pending", "confirmed", "cancelled", "completed"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Bookings in these statuses block the car's dates. */
export const BLOCKING_BOOKING_STATUSES: BookingStatus[] = ["pending", "confirmed"];

export const PAYMENT_METHODS = ["pay_at_pickup"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ["unpaid", "paid"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const CURRENCY = "USD";
