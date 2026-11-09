import { CAR_TYPES, TRANSMISSIONS, type CarType, type Transmission } from "@/lib/constants";
import { parseDateRange } from "@/lib/dates";

export type SearchParams = Record<string, string | string[] | undefined>;

/** Normalized car search filters. Every field is a plain value so it can be a cache key. */
export type CarFilters = {
  location: string;
  pickup: string;
  return: string;
  minPrice: number | null; // dollars
  maxPrice: number | null; // dollars
  type: CarType | "";
  transmission: Transmission | "";
  seats: number | null; // minimum seats
  sort: CarSort;
  page: number;
};

export const CAR_SORTS = {
  recommended: "Recommended",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  newest: "Newest models",
} as const;
export type CarSort = keyof typeof CAR_SORTS;

export const SEAT_OPTIONS = [2, 4, 5, 7, 8];
export const PAGE_SIZE = 12;

const str = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim() : "");
const num = (v: string | string[] | undefined, min: number, max: number) => {
  const n = Number(str(v));
  return str(v) !== "" && Number.isFinite(n) && n >= min && n <= max ? n : null;
};

export function parseCarFilters(sp: SearchParams): CarFilters {
  const range = parseDateRange(str(sp.pickup), str(sp.return));
  const type = str(sp.type);
  const transmission = str(sp.transmission);
  const sort = str(sp.sort);
  let minPrice = num(sp.minPrice, 0, 10_000);
  let maxPrice = num(sp.maxPrice, 0, 10_000);
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }
  return {
    location: str(sp.location).slice(0, 80),
    // Dates are kept only as a valid pair.
    pickup: range ? str(sp.pickup) : "",
    return: range ? str(sp.return) : "",
    minPrice,
    maxPrice,
    type: (CAR_TYPES as readonly string[]).includes(type) ? (type as CarType) : "",
    transmission: (TRANSMISSIONS as readonly string[]).includes(transmission)
      ? (transmission as Transmission)
      : "",
    seats: num(sp.seats, 1, 20),
    sort: sort in CAR_SORTS ? (sort as CarSort) : "recommended",
    page: num(sp.page, 1, 50) ?? 1,
  };
}

/** Builds a query string from filters, dropping empty values and defaults. */
export function carFiltersToQuery(filters: Partial<CarFilters>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === "" || value === null || value === undefined) continue;
    if (key === "sort" && value === "recommended") continue;
    if (key === "page" && value === 1) continue;
    params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function hasDates(filters: Pick<CarFilters, "pickup" | "return">) {
  return !!(filters.pickup && filters.return);
}
