import "server-only";
import { isValidObjectId, type QueryFilter } from "mongoose";
import { cacheLife, cacheTag } from "next/cache";
import { Booking, Car, Company, Review, User, connectDB, type CarDoc } from "@/lib/db";
import { BLOCKING_BOOKING_STATUSES, type CarType, type Transmission } from "@/lib/constants";
import { parseDateRange, toISODate } from "@/lib/dates";
import { PAGE_SIZE, type CarFilters } from "@/lib/search-params";

// Public catalog reads. All cached with "use cache" and tagged, so admin edits
// (updateTag in src/lib/actions) and new bookings refresh them.
// Plain, serializable shapes only (no Mongoose documents or ObjectIds).

export const CATALOG_TAGS = {
  companies: "companies",
  cars: "cars",
  bookings: "bookings",
  reviews: "reviews",
} as const;

export type CompanyCard = {
  id: string;
  slug: string;
  name: string;
  logoUrl: string;
  city: string;
  description: string;
  ratingAvg: number;
  ratingCount: number;
};

export type CarCard = {
  id: string;
  make: string;
  model: string;
  year: number;
  type: CarType;
  transmission: Transmission;
  seats: number;
  pricePerDayCents: number;
  photoUrl: string;
  company: { name: string; slug: string; city: string };
};

export type CompanyDetails = CompanyCard & {
  address: string;
  phone: string;
  email: string;
  website: string;
  reviews: { id: string; rating: number; comment: string; author: string; date: string }[];
};

export type CarDetails = Omit<CarCard, "photoUrl" | "company"> & {
  description: string;
  photos: string[];
  isAvailable: boolean;
  company: CompanyCard & { address: string; phone: string };
  /** Upcoming pending/confirmed bookings as half-open [pickup, return) YYYY-MM-DD ranges. */
  bookedRanges: { pickup: string; return: string }[];
};

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type LeanCompany = {
  _id: { toString(): string };
  slug: string;
  name: string;
  logoUrl?: string | null;
  city: string;
  description?: string | null;
  ratingAvg?: number | null;
  ratingCount?: number | null;
};

function toCompanyCard(c: LeanCompany): CompanyCard {
  return {
    id: c._id.toString(),
    slug: c.slug,
    name: c.name,
    logoUrl: c.logoUrl ?? "",
    city: c.city,
    description: c.description ?? "",
    ratingAvg: c.ratingAvg ?? 0,
    ratingCount: c.ratingCount ?? 0,
  };
}

function coverPhoto(photos: { url: string; order?: number | null }[] | undefined) {
  return [...(photos ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))[0]?.url ?? "";
}

function toCarCard(
  car: Pick<
    CarDoc,
    "make" | "model" | "year" | "type" | "transmission" | "seats" | "pricePerDayCents" | "photos"
  > & { _id: { toString(): string } },
  company: { name: string; slug: string; city: string },
): CarCard {
  return {
    id: car._id.toString(),
    make: car.make,
    model: car.model,
    year: car.year,
    type: car.type as CarType,
    transmission: car.transmission as Transmission,
    seats: car.seats,
    pricePerDayCents: car.pricePerDayCents,
    photoUrl: coverPhoto(car.photos),
    company: { name: company.name, slug: company.slug, city: company.city },
  };
}

// ---------------------------------------------------------------- Home

export async function getFeaturedCompanies(limit = 6): Promise<CompanyCard[]> {
  "use cache";
  cacheTag(CATALOG_TAGS.companies);
  cacheLife("hours");

  await connectDB();
  const companies = await Company.find({ status: "active" })
    .sort({ featured: -1, ratingAvg: -1, name: 1 })
    .limit(limit)
    .lean();
  return companies.map(toCompanyCard);
}

export async function getFeaturedCars(limit = 8): Promise<CarCard[]> {
  "use cache";
  cacheTag(CATALOG_TAGS.cars, CATALOG_TAGS.companies);
  cacheLife("hours");

  await connectDB();
  const activeCompanies = await Company.find({ status: "active" }).select("name slug city").lean();
  const byId = new Map(activeCompanies.map((c) => [c._id.toString(), c]));

  const cars = await Car.find({
    isAvailable: true,
    companyId: { $in: activeCompanies.map((c) => c._id) },
  })
    .sort({ featured: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  return cars.map((car) => toCarCard(car, byId.get(car.companyId.toString())!));
}

/** Cities that have at least one active company (for location suggestions). */
export async function getCities(): Promise<string[]> {
  "use cache";
  cacheTag(CATALOG_TAGS.companies);
  cacheLife("hours");

  await connectDB();
  const cities = await Company.distinct("city", { status: "active" });
  return (cities as string[]).sort((a, b) => a.localeCompare(b));
}

// ---------------------------------------------------------------- Companies

export type CompanySort = "rating" | "name";

export async function searchCompanies(filters: {
  location: string;
  sort: CompanySort;
}): Promise<(CompanyCard & { carCount: number })[]> {
  "use cache";
  cacheTag(CATALOG_TAGS.companies, CATALOG_TAGS.cars);
  cacheLife("hours");

  await connectDB();
  const query: QueryFilter<LeanCompany> = { status: "active" };
  if (filters.location) {
    const rx = new RegExp(escapeRegex(filters.location), "i");
    query.$or = [{ city: rx }, { name: rx }, { address: rx }];
  }
  const companies = await Company.find(query)
    .sort(filters.sort === "name" ? { name: 1 } : { ratingAvg: -1, ratingCount: -1, name: 1 })
    .lean();

  const counts = await Car.aggregate<{ _id: unknown; count: number }>([
    { $match: { isAvailable: true, companyId: { $in: companies.map((c) => c._id) } } },
    { $group: { _id: "$companyId", count: { $sum: 1 } } },
  ]);
  const countById = new Map(counts.map((c) => [String(c._id), c.count]));

  return companies.map((c) => ({
    ...toCompanyCard(c),
    carCount: countById.get(c._id.toString()) ?? 0,
  }));
}

export async function getCompanyBySlug(slug: string): Promise<CompanyDetails | null> {
  "use cache";
  cacheTag(CATALOG_TAGS.companies, CATALOG_TAGS.reviews);
  cacheLife("hours");

  await connectDB();
  const company = await Company.findOne({ slug: slug.toLowerCase(), status: "active" }).lean();
  if (!company) return null;

  const reviews = await Review.find({ companyId: company._id, hidden: false })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  const authors = await User.find({ _id: { $in: reviews.map((r) => r.userId) } })
    .select("name")
    .lean();
  const nameById = new Map(authors.map((u) => [u._id.toString(), u.name]));

  return {
    ...toCompanyCard(company),
    address: company.address,
    phone: company.phone ?? "",
    email: company.email ?? "",
    website: company.website ?? "",
    reviews: reviews.map((r) => ({
      id: r._id.toString(),
      rating: r.rating,
      comment: r.comment ?? "",
      author: shortName(nameById.get(r.userId.toString()) ?? "CarSurf renter"),
      date: (r.createdAt ?? new Date(0)).toISOString(),
    })),
  };
}

/** "Maya Chen" → "Maya C." (reviews never show full names). */
function shortName(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.at(-1);
  return last ? `${first} ${last[0]!.toUpperCase()}.` : (first ?? "");
}

// ---------------------------------------------------------------- Cars

/** Car ids that have a pending/confirmed booking overlapping [pickup, return). */
async function bookedCarIds(pickup: Date, ret: Date) {
  const ids = await Booking.distinct("carId", {
    status: { $in: BLOCKING_BOOKING_STATUSES },
    pickupDate: { $lt: ret },
    returnDate: { $gt: pickup },
  });
  return ids;
}

export async function searchCars(
  filters: CarFilters & { companyId?: string },
): Promise<{ cars: CarCard[]; total: number; hasMore: boolean }> {
  "use cache";
  cacheTag(CATALOG_TAGS.cars, CATALOG_TAGS.companies, CATALOG_TAGS.bookings);
  cacheLife("minutes");

  await connectDB();

  const companyQuery: QueryFilter<LeanCompany> = { status: "active" };
  if (filters.companyId) {
    if (!isValidObjectId(filters.companyId)) return { cars: [], total: 0, hasMore: false };
    companyQuery._id = filters.companyId;
  }
  if (filters.location) {
    const rx = new RegExp(escapeRegex(filters.location), "i");
    companyQuery.$or = [{ city: rx }, { address: rx }];
  }
  const companies = await Company.find(companyQuery).select("name slug city").lean();
  const companyById = new Map(companies.map((c) => [c._id.toString(), c]));

  const query: QueryFilter<CarDoc> = {
    isAvailable: true,
    companyId: { $in: companies.map((c) => c._id) },
  };
  if (filters.type) query.type = filters.type;
  if (filters.transmission) query.transmission = filters.transmission;
  if (filters.seats) query.seats = { $gte: filters.seats };
  if (filters.minPrice !== null || filters.maxPrice !== null) {
    query.pricePerDayCents = {
      ...(filters.minPrice !== null ? { $gte: Math.round(filters.minPrice * 100) } : {}),
      ...(filters.maxPrice !== null ? { $lte: Math.round(filters.maxPrice * 100) } : {}),
    };
  }
  const range = parseDateRange(filters.pickup, filters.return);
  if (range) {
    query._id = { $nin: await bookedCarIds(range.pickup, range.return) };
  }

  const sort: Record<string, 1 | -1> =
    filters.sort === "price-asc"
      ? { pricePerDayCents: 1, _id: 1 }
      : filters.sort === "price-desc"
        ? { pricePerDayCents: -1, _id: 1 }
        : filters.sort === "newest"
          ? { year: -1, createdAt: -1, _id: 1 }
          : { featured: -1, createdAt: -1, _id: 1 };

  const limit = PAGE_SIZE * filters.page;
  const [cars, total] = await Promise.all([
    Car.find(query).sort(sort).limit(limit).lean(),
    Car.countDocuments(query),
  ]);

  return {
    cars: cars.map((car) => toCarCard(car, companyById.get(car.companyId.toString())!)),
    total,
    hasMore: total > limit,
  };
}

export async function getCarDetails(id: string): Promise<CarDetails | null> {
  "use cache";
  cacheTag(CATALOG_TAGS.cars, CATALOG_TAGS.companies, CATALOG_TAGS.bookings);
  cacheLife("minutes");

  if (!isValidObjectId(id)) return null;
  await connectDB();
  const car = await Car.findById(id).lean();
  if (!car) return null;
  const company = await Company.findOne({ _id: car.companyId, status: "active" }).lean();
  if (!company) return null;

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const bookings = await Booking.find({
    carId: car._id,
    status: { $in: BLOCKING_BOOKING_STATUSES },
    returnDate: { $gt: today },
  })
    .select("pickupDate returnDate")
    .sort({ pickupDate: 1 })
    .lean();

  return {
    id: car._id.toString(),
    make: car.make,
    model: car.model,
    year: car.year,
    type: car.type as CarType,
    transmission: car.transmission as Transmission,
    seats: car.seats,
    pricePerDayCents: car.pricePerDayCents,
    description: car.description ?? "",
    photos: [...car.photos].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((p) => p.url),
    isAvailable: !!car.isAvailable,
    company: {
      ...toCompanyCard(company),
      address: company.address,
      phone: company.phone ?? "",
    },
    bookedRanges: bookings.map((b) => ({
      pickup: toISODate(b.pickupDate),
      return: toISODate(b.returnDate),
    })),
  };
}
