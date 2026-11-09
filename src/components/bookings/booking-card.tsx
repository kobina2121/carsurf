import Link from "next/link";
import { CalendarDays, HandCoins, MapPin, Star } from "lucide-react";
import { CarPhoto } from "@/components/catalog/cards";
import { Badge } from "@/components/ui/misc";
import type { BookingStatus } from "@/lib/constants";
import type { MyBooking } from "@/lib/data/bookings";
import { daysBetween, formatDate, parseISODate } from "@/lib/dates";
import { cn, formatMoney } from "@/lib/utils";

const STATUS: Record<
  BookingStatus,
  { label: string; tone: "warning" | "success" | "neutral" | "danger" }
> = {
  pending: { label: "Awaiting confirmation", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "success" },
  completed: { label: "Completed", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const s = STATUS[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

/** "Today", "Tomorrow", "In 5 days" relative to `today` (YYYY-MM-DD). */
function countdown(pickup: string, today: string) {
  const p = parseISODate(pickup);
  const t = parseISODate(today);
  if (!p || !t) return "";
  const d = daysBetween(t, p);
  if (d <= 0) return "Under way";
  if (d === 1) return "Tomorrow";
  return `In ${d} days`;
}

/** The highlighted "next trip" card at the top of Upcoming. */
export function NextTripCard({ booking, today }: { booking: MyBooking; today: string }) {
  const title = `${booking.car.make} ${booking.car.model}`;
  return (
    <Link href={`/bookings/${booking.id}`} className="block">
      <article className="relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#0b1c3d_0%,#0b2a6b_55%,#0a5bd9_100%)] p-5 text-white shadow-[0_12px_40px_rgb(11_28_61/0.25)] sm:p-6">
        <svg
          aria-hidden
          className="absolute -right-16 -bottom-10 -z-10 h-[150%] opacity-15"
          viewBox="0 0 400 400"
          fill="none"
        >
          <path d="M60 400 C140 300 220 230 400 180" stroke="white" strokeWidth="26" />
          <path
            d="M150 400 C210 320 270 270 400 240"
            stroke="white"
            strokeWidth="6"
            strokeDasharray="22 22"
          />
        </svg>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-white/70 uppercase">
              Next trip · {countdown(booking.pickupDate, today)}
            </p>
            <h2 className="font-brand mt-1 text-2xl font-bold tracking-tight">{title}</h2>
            <p className="text-sm text-white/75">
              {booking.car.year} · {booking.company.name}
            </p>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            {STATUS[booking.status].label}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-white/10 p-3 text-sm backdrop-blur">
          <div>
            <p className="text-xs text-white/60">Pickup</p>
            <p className="font-semibold">{formatDate(booking.pickupDate)}</p>
          </div>
          <div>
            <p className="text-xs text-white/60">Return</p>
            <p className="font-semibold">{formatDate(booking.returnDate)}</p>
          </div>
          <div className="col-span-2 flex items-start gap-1.5 text-white/85">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
            {booking.pickupLocation}
          </div>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-white/60">Booking reference</p>
            <p className="font-brand text-lg font-bold tracking-wider">{booking.reference}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-white/60">Pay at pickup</p>
            <p className="text-lg font-bold">{formatMoney(booking.totalCents)}</p>
          </div>
        </div>
      </article>
    </Link>
  );
}

export function BookingCard({ booking }: { booking: MyBooking }) {
  const title = `${booking.car.make} ${booking.car.model}`;
  const muted = booking.status === "cancelled";
  return (
    <article
      className={cn(
        "border-border bg-surface shadow-card flex gap-3 rounded-2xl border p-3 sm:gap-4",
        muted && "opacity-75",
      )}
    >
      <Link
        href={`/cars/${booking.car.id}`}
        className="w-24 shrink-0 overflow-hidden rounded-xl sm:w-32"
      >
        <CarPhoto url={booking.car.photoUrl} alt={title} className="h-full" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{title}</h3>
          <p className="text-muted-foreground truncate text-xs">
            {booking.car.year} ·{" "}
            <Link href={`/companies/${booking.company.slug}`} className="hover:underline">
              {booking.company.name}
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={booking.status} />
          {booking.needsReview ? (
            <Link
              href={`/bookings/${booking.id}#review`}
              className="bg-accent/15 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold text-[#b26b00] dark:text-[#f5a524]"
            >
              <Star className="fill-accent text-accent size-3" aria-hidden />
              Leave a review
            </Link>
          ) : null}
        </div>
        <p className="text-muted-foreground flex flex-wrap items-center gap-x-1.5 text-xs sm:text-sm">
          <CalendarDays className="size-3.5 shrink-0" aria-hidden />
          {formatDate(booking.pickupDate)} – {formatDate(booking.returnDate)}
          <span className="hidden min-[400px]:inline">
            · {booking.days} day{booking.days === 1 ? "" : "s"}
          </span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <Link
            href={`/bookings/${booking.id}`}
            className="text-primary font-mono text-xs font-medium hover:underline"
          >
            {booking.reference} · Details
          </Link>
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            {booking.status === "pending" || booking.status === "confirmed" ? (
              <HandCoins className="text-primary size-4" aria-label="Pay at pickup" />
            ) : null}
            {formatMoney(booking.totalCents)}
          </span>
        </div>
      </div>
    </article>
  );
}
