import "server-only";
import { isValidObjectId, type QueryFilter } from "mongoose";
import { connection } from "next/server";
import {
  Booking,
  Car,
  Company,
  CompanyApplication,
  Review,
  User,
  connectDB,
  type BookingDoc,
  type CarDoc,
  type CompanyDoc,
  type UserDoc,
} from "@/lib/db";
import { parseISODate, toISODate } from "@/lib/dates";
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
  BLOCKING_BOOKING_STATUSES,
  BOOKING_STATUSES,
  type BookingStatus,
  CAR_TYPES,
  COMPANY_STATUSES,
  type CarType,
  type CompanyStatus,
  type Transmission,
} from "@/lib/constants";

// Live (uncached) reads for the admin panel. Callers must be inside <Suspense> and
// behind requireAdmin().

export type AdminCompanyRow = {
  id: string;
  slug: string;
  name: string;
  logoUrl: string;
  city: string;
  status: CompanyStatus;
  featured: boolean;
  carCount: number;
  ratingAvg: number;
  ratingCount: number;
};

export type AdminCompany = {
  id: string;
  slug: string;
  name: string;
  logoUrl: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  website: string;
  status: CompanyStatus;
  featured: boolean;
  bookingCount: number;
};

export type AdminCarRow = {
  id: string;
  make: string;
  model: string;
  year: number;
  type: CarType;
  transmission: Transmission;
  seats: number;
  pricePerDayCents: number;
  isAvailable: boolean;
  featured: boolean;
  photoUrl: string;
  company: { id: string; name: string; status: CompanyStatus } | null;
  upcomingBookings: number;
};

export type AdminCar = {
  id: string;
  companyId: string;
  make: string;
  model: string;
  year: number;
  type: CarType;
  transmission: Transmission;
  seats: number;
  pricePerDayCents: number;
  description: string;
  isAvailable: boolean;
  featured: boolean;
  photos: string[];
};

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function ready() {
  await connection();
  await connectDB();
}

export async function listCompanies(filters: { q?: string; status?: string }) {
  await ready();
  const query: QueryFilter<CompanyDoc> = {};
  if (filters.q?.trim()) {
    const rx = new RegExp(escapeRegex(filters.q.trim()), "i");
    query.$or = [{ name: rx }, { city: rx }];
  }
  if (COMPANY_STATUSES.includes(filters.status as CompanyStatus))
    query.status = filters.status as CompanyStatus;

  const companies = await Company.find(query).sort({ name: 1 }).lean();
  const counts = await Car.aggregate<{ _id: unknown; count: number }>([
    { $match: { companyId: { $in: companies.map((c) => c._id) } } },
    { $group: { _id: "$companyId", count: { $sum: 1 } } },
  ]);
  const carCount = new Map(counts.map((c) => [String(c._id), c.count]));

  return companies.map((c): AdminCompanyRow => ({
    id: c._id.toString(),
    slug: c.slug,
    name: c.name,
    logoUrl: c.logoUrl ?? "",
    city: c.city,
    status: c.status as CompanyStatus,
    featured: !!c.featured,
    carCount: carCount.get(c._id.toString()) ?? 0,
    ratingAvg: c.ratingAvg ?? 0,
    ratingCount: c.ratingCount ?? 0,
  }));
}

export async function getCompany(id: string): Promise<AdminCompany | null> {
  await ready();
  if (!isValidObjectId(id)) return null;
  const c = await Company.findById(id).lean();
  if (!c) return null;
  return {
    id: c._id.toString(),
    slug: c.slug,
    name: c.name,
    logoUrl: c.logoUrl ?? "",
    description: c.description ?? "",
    address: c.address,
    city: c.city,
    phone: c.phone ?? "",
    email: c.email ?? "",
    website: c.website ?? "",
    status: c.status as CompanyStatus,
    featured: !!c.featured,
    bookingCount: await Booking.countDocuments({ companyId: c._id }),
  };
}

export async function companyOptions() {
  await ready();
  const companies = await Company.find().select("name status").sort({ name: 1 }).lean();
  return companies.map((c) => ({
    id: c._id.toString(),
    name: c.name,
    status: c.status as CompanyStatus,
  }));
}

export async function listCars(filters: { q?: string; companyId?: string; type?: string }) {
  await ready();
  const query: QueryFilter<CarDoc> = {};
  if (filters.q?.trim()) {
    const rx = new RegExp(escapeRegex(filters.q.trim()), "i");
    query.$or = [{ make: rx }, { model: rx }];
  }
  if (filters.companyId && isValidObjectId(filters.companyId)) query.companyId = filters.companyId;
  if (CAR_TYPES.includes(filters.type as CarType)) query.type = filters.type as CarType;

  const cars = await Car.find(query).sort({ make: 1, model: 1, year: -1 }).lean();
  const companies = await Company.find({ _id: { $in: [...new Set(cars.map((c) => c.companyId))] } })
    .select("name status")
    .lean();
  const companyById = new Map(companies.map((c) => [c._id.toString(), c]));

  const upcoming = await Booking.aggregate<{ _id: unknown; count: number }>([
    {
      $match: {
        carId: { $in: cars.map((c) => c._id) },
        status: { $in: BLOCKING_BOOKING_STATUSES },
        returnDate: { $gt: new Date() },
      },
    },
    { $group: { _id: "$carId", count: { $sum: 1 } } },
  ]);
  const upcomingByCar = new Map(upcoming.map((u) => [String(u._id), u.count]));

  return cars.map((car): AdminCarRow => {
    const company = companyById.get(car.companyId.toString());
    const cover = [...car.photos].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))[0];
    return {
      id: car._id.toString(),
      make: car.make,
      model: car.model,
      year: car.year,
      type: car.type as CarType,
      transmission: car.transmission as Transmission,
      seats: car.seats,
      pricePerDayCents: car.pricePerDayCents,
      isAvailable: !!car.isAvailable,
      featured: !!car.featured,
      photoUrl: cover?.url ?? "",
      company: company
        ? {
            id: company._id.toString(),
            name: company.name,
            status: company.status as CompanyStatus,
          }
        : null,
      upcomingBookings: upcomingByCar.get(car._id.toString()) ?? 0,
    };
  });
}

export async function getCar(id: string): Promise<AdminCar | null> {
  await ready();
  if (!isValidObjectId(id)) return null;
  const car = await Car.findById(id).lean();
  if (!car) return null;
  return {
    id: car._id.toString(),
    companyId: car.companyId.toString(),
    make: car.make,
    model: car.model,
    year: car.year,
    type: car.type as CarType,
    transmission: car.transmission as Transmission,
    seats: car.seats,
    pricePerDayCents: car.pricePerDayCents,
    description: car.description ?? "",
    isAvailable: !!car.isAvailable,
    featured: !!car.featured,
    photos: [...car.photos].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((p) => p.url),
  };
}

// ---------------------------------------------------------------- Bookings

export type AdminBookingRow = {
  id: string;
  reference: string;
  status: BookingStatus;
  pickupDate: string;
  returnDate: string;
  days: number;
  totalCents: number;
  car: string;
  company: { id: string; name: string };
  renter: { id: string; name: string; email: string };
  createdAt: string;
};

export type AdminBookingFilters = {
  q?: string;
  status?: string;
  companyId?: string;
  from?: string; // pickup on/after
  to?: string; // pickup on/before
  userId?: string;
  page?: number;
};

export const ADMIN_BOOKINGS_PAGE_SIZE = 25;

export async function listAdminBookings(filters: AdminBookingFilters) {
  await ready();
  const query: QueryFilter<BookingDoc> = {};
  if ((BOOKING_STATUSES as readonly string[]).includes(filters.status ?? "")) {
    query.status = filters.status as BookingStatus;
  }
  if (filters.companyId && isValidObjectId(filters.companyId)) {
    query.companyId = filters.companyId;
  }
  if (filters.userId && isValidObjectId(filters.userId)) query.userId = filters.userId;
  const from = parseISODate(filters.from);
  const to = parseISODate(filters.to);
  if (from || to) {
    query.pickupDate = { ...(from ? { $gte: from } : {}), ...(to ? { $lte: to } : {}) };
  }
  const q = filters.q?.trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    const users = await User.find({ $or: [{ name: rx }, { email: rx }] })
      .select("_id")
      .limit(200)
      .lean();
    query.$or = [{ reference: rx }, { userId: { $in: users.map((u) => u._id) } }];
  }

  const page = Math.max(1, filters.page ?? 1);
  const [rows, total] = await Promise.all([
    Booking.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * ADMIN_BOOKINGS_PAGE_SIZE)
      .limit(ADMIN_BOOKINGS_PAGE_SIZE)
      .lean(),
    Booking.countDocuments(query),
  ]);
  const users = await User.find({ _id: { $in: rows.map((b) => b.userId) } })
    .select("name email")
    .lean();
  const userById = new Map(users.map((u) => [u._id.toString(), u]));

  return {
    total,
    page,
    pages: Math.max(1, Math.ceil(total / ADMIN_BOOKINGS_PAGE_SIZE)),
    rows: rows.map((b): AdminBookingRow => {
      const u = userById.get(b.userId.toString());
      return {
        id: b._id.toString(),
        reference: b.reference,
        status: b.status as BookingStatus,
        pickupDate: toISODate(b.pickupDate),
        returnDate: toISODate(b.returnDate),
        days: b.days,
        totalCents: b.totalCents,
        car: `${b.carSnapshot?.make ?? ""} ${b.carSnapshot?.model ?? ""}`.trim(),
        company: { id: b.companyId.toString(), name: b.companySnapshot?.name ?? "" },
        renter: {
          id: b.userId.toString(),
          name: u?.name ?? "Deleted user",
          email: u?.email ?? "",
        },
        createdAt: (b.createdAt ?? new Date()).toISOString(),
      };
    }),
  };
}

export type AdminBookingDetails = AdminBookingRow & {
  carId: string;
  carYear: number;
  photoUrl: string;
  pricePerDayCents: number;
  pickupLocation: string;
  paymentMethod: string;
  paymentStatus: string;
  cancelReason: string;
  cancelledBy: string;
  timeline: { label: string; at: string }[];
};

export async function getAdminBooking(id: string): Promise<AdminBookingDetails | null> {
  await ready();
  if (!isValidObjectId(id)) return null;
  const b = await Booking.findById(id).lean();
  if (!b) return null;
  const u = await User.findById(b.userId).select("name email").lean();
  const iso = (d?: Date | null) => (d ? d.toISOString() : "");
  const timeline = [
    { label: "Booked", at: iso(b.createdAt) },
    { label: "Confirmed", at: iso(b.confirmedAt) },
    { label: "Completed", at: iso(b.completedAt) },
    { label: `Cancelled${b.cancelledBy ? ` by ${b.cancelledBy}` : ""}`, at: iso(b.cancelledAt) },
  ].filter((t) => t.at);

  return {
    id: b._id.toString(),
    reference: b.reference,
    status: b.status as BookingStatus,
    pickupDate: toISODate(b.pickupDate),
    returnDate: toISODate(b.returnDate),
    days: b.days,
    totalCents: b.totalCents,
    pricePerDayCents: b.pricePerDayCents,
    car: `${b.carSnapshot?.make ?? ""} ${b.carSnapshot?.model ?? ""}`.trim(),
    carId: b.carId.toString(),
    carYear: b.carSnapshot?.year ?? 0,
    photoUrl: b.carSnapshot?.photoUrl ?? "",
    company: { id: b.companyId.toString(), name: b.companySnapshot?.name ?? "" },
    renter: { id: b.userId.toString(), name: u?.name ?? "Deleted user", email: u?.email ?? "" },
    pickupLocation: b.pickupLocation,
    paymentMethod: b.paymentMethod ?? "pay_at_pickup",
    paymentStatus: b.paymentStatus ?? "unpaid",
    cancelReason: b.cancelReason ?? "",
    cancelledBy: b.cancelledBy ?? "",
    createdAt: iso(b.createdAt),
    timeline,
  };
}

// ---------------------------------------------------------------- Applications

export type AdminApplication = {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  fleetSize: number;
  website: string;
  description: string;
  status: "pending" | "approved" | "rejected";
  adminNote: string;
  companyId: string;
  createdAt: string;
  reviewedAt: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toApplication(a: Record<string, any>): AdminApplication {
  return {
    id: a._id.toString(),
    companyName: a.companyName,
    contactName: a.contactName,
    email: a.email,
    phone: a.phone,
    city: a.city,
    address: a.address,
    fleetSize: a.fleetSize ?? 0,
    website: a.website ?? "",
    description: a.description ?? "",
    status: a.status,
    adminNote: a.adminNote ?? "",
    companyId: a.companyId?.toString() ?? "",
    createdAt: (a.createdAt ?? new Date()).toISOString(),
    reviewedAt: a.reviewedAt ? a.reviewedAt.toISOString() : "",
  };
}

export async function listApplications(status: string) {
  await ready();
  const filter = (APPLICATION_STATUSES as readonly string[]).includes(status)
    ? { status: status as ApplicationStatus }
    : {};
  const [apps, counts] = await Promise.all([
    CompanyApplication.find(filter).sort({ createdAt: -1 }).limit(200).lean(),
    CompanyApplication.aggregate<{ _id: string; n: number }>([
      { $group: { _id: "$status", n: { $sum: 1 } } },
    ]),
  ]);
  return {
    applications: apps.map(toApplication),
    counts: Object.fromEntries(counts.map((c) => [c._id, c.n])) as Record<string, number>,
  };
}

export async function getApplication(id: string) {
  await ready();
  if (!isValidObjectId(id)) return null;
  const a = await CompanyApplication.findById(id).lean();
  return a ? toApplication(a) : null;
}

// ---------------------------------------------------------------- Reviews

export async function listCompanyReviews(companyId: string) {
  await ready();
  if (!isValidObjectId(companyId)) return [];
  const reviews = await Review.find({ companyId }).sort({ createdAt: -1 }).limit(100).lean();
  const users = await User.find({ _id: { $in: reviews.map((r) => r.userId) } })
    .select("name")
    .lean();
  const nameById = new Map(users.map((u) => [u._id.toString(), u.name]));
  return reviews.map((r) => ({
    id: r._id.toString(),
    rating: r.rating,
    comment: r.comment ?? "",
    hidden: !!r.hidden,
    author: nameById.get(r.userId.toString()) ?? "Deleted user",
    bookingId: r.bookingId.toString(),
    createdAt: (r.createdAt ?? new Date()).toISOString(),
  }));
}

// ---------------------------------------------------------------- Renters

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  banned: boolean;
  banReason: string;
  createdAt: string;
  bookings: number;
  upcoming: number;
};

export async function listUsers(filters: { q?: string; show?: string }) {
  await ready();
  const query: QueryFilter<UserDoc> = {};
  if (filters.show === "admins") query.role = "admin";
  else if (filters.show === "disabled") query.banned = true;
  else query.role = { $ne: "admin" };
  const q = filters.q?.trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    query.$or = [{ name: rx }, { email: rx }];
  }
  const users = await User.find(query).sort({ createdAt: -1 }).limit(200).lean();
  const counts = await Booking.aggregate<{ _id: unknown; total: number; upcoming: number }>([
    { $match: { userId: { $in: users.map((u) => u._id) } } },
    {
      $group: {
        _id: "$userId",
        total: { $sum: 1 },
        upcoming: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $in: ["$status", BLOCKING_BOOKING_STATUSES] },
                  { $gt: ["$returnDate", new Date()] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);
  const byId = new Map(counts.map((c) => [String(c._id), c]));
  return users.map((u): AdminUserRow => ({
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role === "admin" ? "admin" : "user",
    banned: !!u.banned,
    banReason: u.banReason ?? "",
    createdAt: (u.createdAt ?? new Date()).toISOString(),
    bookings: byId.get(u._id.toString())?.total ?? 0,
    upcoming: byId.get(u._id.toString())?.upcoming ?? 0,
  }));
}

export async function getUser(id: string): Promise<AdminUserRow | null> {
  await ready();
  if (!isValidObjectId(id)) return null;
  const rows = await (async () => {
    const u = await User.findById(id).lean();
    if (!u) return null;
    const [total, upcoming] = await Promise.all([
      Booking.countDocuments({ userId: u._id }),
      Booking.countDocuments({
        userId: u._id,
        status: { $in: BLOCKING_BOOKING_STATUSES },
        returnDate: { $gt: new Date() },
      }),
    ]);
    return {
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role === "admin" ? "admin" : "user",
      banned: !!u.banned,
      banReason: u.banReason ?? "",
      createdAt: (u.createdAt ?? new Date()).toISOString(),
      bookings: total,
      upcoming,
    } satisfies AdminUserRow;
  })();
  return rows;
}
