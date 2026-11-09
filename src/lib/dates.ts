// Rental dates are calendar dates (no times), passed around as "YYYY-MM-DD" strings and
// stored as UTC midnight. A rental covers [pickup, return): returning on the 10th frees the
// car for someone else to pick up on the 10th. Safe to import on client and server.

export const MAX_RENTAL_DAYS = 60;
const DAY_MS = 24 * 60 * 60 * 1000;

export function parseISODate(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number) as [number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  // Rejects impossible dates like 2026-02-31.
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
    ? date
    : null;
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Today in the viewer's local time zone, as YYYY-MM-DD (call on the client). */
export function localTodayISO(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDaysISO(iso: string, days: number): string {
  const date = parseISODate(iso);
  return date ? toISODate(new Date(date.getTime() + days * DAY_MS)) : iso;
}

export function daysBetween(pickup: Date, ret: Date): number {
  return Math.round((ret.getTime() - pickup.getTime()) / DAY_MS);
}

export type DateRange = { pickup: Date; return: Date; days: number };

/** A valid range: both dates real, return after pickup, at most MAX_RENTAL_DAYS. */
export function parseDateRange(pickup: unknown, ret: unknown): DateRange | null {
  const p = parseISODate(pickup);
  const r = parseISODate(ret);
  if (!p || !r) return null;
  const days = daysBetween(p, r);
  if (days < 1 || days > MAX_RENTAL_DAYS) return null;
  return { pickup: p, return: r, days };
}

const shortFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

/** "Mon, Nov 9" for a YYYY-MM-DD string or UTC-midnight Date. */
export function formatDate(value: Date | string): string {
  const date = typeof value === "string" ? parseISODate(value) : value;
  return date ? shortFormat.format(date) : "";
}

export function formatRange(pickup: Date | string, ret: Date | string): string {
  return `${formatDate(pickup)} – ${formatDate(ret)}`;
}
