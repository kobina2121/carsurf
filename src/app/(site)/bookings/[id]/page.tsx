import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  HandCoins,
  Mail,
  MapPin,
  Phone,
  Star,
  XCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/bookings/booking-card";
import { CancelBooking } from "@/components/bookings/cancel-booking";
import { ReviewForm } from "@/components/bookings/review-form";
import { allowedActions } from "@/lib/bookings/status";
import { CarPhoto } from "@/components/catalog/cards";
import { ButtonLink } from "@/components/ui/button";
import { Card, Container, Skeleton } from "@/components/ui/misc";
import { requireUser } from "@/lib/auth/session";
import { getBookingForUser } from "@/lib/data/bookings";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Booking" };

export default function BookingPage({ params, searchParams }: PageProps<"/bookings/[id]">) {
  return (
    <Container className="max-w-2xl pt-4 sm:pt-8">
      <Suspense fallback={<Skeleton className="h-[36rem] rounded-3xl" />}>
        <BookingDetails params={params} searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function BookingDetails({ params, searchParams }: PageProps<"/bookings/[id]">) {
  const { id } = await params;
  const { new: isNew } = await searchParams;
  const user = await requireUser(`/bookings/${id}`);
  const booking = await getBookingForUser(id, user);
  if (!booking) notFound();
  const title = `${booking.car.make} ${booking.car.model}`;
  const canCancel = allowedActions(
    { status: booking.status, pickupDate: booking.pickupDate, userId: booking.ownerId },
    { role: "renter", userId: user.id },
  ).includes("cancel");

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/bookings"
        className="text-muted-foreground hover:text-foreground flex w-fit items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden />
        My bookings
      </Link>

      {isNew ? (
        <div
          role="status"
          className="bg-success-soft text-success flex items-start gap-3 rounded-2xl p-4"
        >
          <CheckCircle2 className="mt-0.5 size-6 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">Booking request sent!</p>
            <p className="text-sm opacity-90">
              {booking.company.name} will confirm it shortly. You&apos;ll find it in My bookings,
              even without signal.
            </p>
          </div>
        </div>
      ) : null}

      {/* Ticket */}
      <article className="border-border bg-surface shadow-card overflow-hidden rounded-3xl border">
        <div className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#0b1c3d_0%,#0b2a6b_55%,#0a5bd9_100%)] p-5 text-white sm:p-6">
          <svg
            aria-hidden
            className="absolute -right-16 -bottom-10 -z-10 h-[160%] opacity-15"
            viewBox="0 0 400 400"
            fill="none"
          >
            <path d="M60 400 C140 300 220 230 400 180" stroke="white" strokeWidth="26" />
          </svg>
          <div className="flex flex-wrap-reverse items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[0.18em] text-white/70 uppercase">
                Booking reference
              </p>
              <p className="font-brand mt-1 text-2xl font-bold tracking-wider whitespace-nowrap sm:text-3xl">
                {booking.reference}
              </p>
            </div>
            <StatusBadge status={booking.status} />
          </div>
          <p className="mt-3 text-sm text-white/75">
            Show this reference at the rental desk when you pick up the car.
          </p>
        </div>

        <div className="flex gap-4 p-5 sm:p-6">
          <Link
            href={`/cars/${booking.car.id}`}
            className="w-28 shrink-0 overflow-hidden rounded-xl sm:w-36"
          >
            <CarPhoto url={booking.car.photoUrl} alt={title} />
          </Link>
          <div className="min-w-0">
            <h1 className="font-brand truncate text-xl font-bold tracking-tight">{title}</h1>
            <p className="text-muted-foreground text-sm">
              {booking.car.year} ·{" "}
              <Link href={`/companies/${booking.company.slug}`} className="hover:underline">
                {booking.company.name}
              </Link>
            </p>
          </div>
        </div>

        <dl className="border-border grid grid-cols-2 gap-x-4 gap-y-4 border-t border-dashed p-5 text-sm sm:p-6">
          <div>
            <dt className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <CalendarDays className="size-3.5" aria-hidden />
              Pickup
            </dt>
            <dd className="mt-0.5 font-semibold">{formatDate(booking.pickupDate)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <CalendarDays className="size-3.5" aria-hidden />
              Return
            </dt>
            <dd className="mt-0.5 font-semibold">{formatDate(booking.returnDate)}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <MapPin className="size-3.5" aria-hidden />
              Pickup &amp; return location
            </dt>
            <dd className="mt-0.5 font-semibold">{booking.pickupLocation}</dd>
          </div>
        </dl>

        <dl className="border-border flex flex-col gap-2 border-t border-dashed p-5 text-sm sm:p-6">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">
              {formatMoney(booking.pricePerDayCents)} × {booking.days} day
              {booking.days === 1 ? "" : "s"}
            </dt>
            <dd>{formatMoney(booking.totalCents)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatMoney(booking.totalCents)}</dd>
          </div>
          <p className="bg-primary-soft text-primary mt-2 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium">
            <HandCoins className="size-4 shrink-0" aria-hidden />
            Pay at pickup. No payment taken now.
          </p>
        </dl>
      </article>

      {booking.status === "pending" ? (
        <Card className="text-muted-foreground flex items-start gap-3 p-4 text-sm">
          <Clock className="text-warning mt-0.5 size-5 shrink-0" aria-hidden />
          <p>
            <span className="text-foreground font-medium">Waiting for confirmation.</span> The
            rental company reviews new bookings and confirms them, usually within a few hours.
          </p>
        </Card>
      ) : null}

      {booking.status === "cancelled" ? (
        <Card className="text-muted-foreground flex items-start gap-3 p-4 text-sm">
          <XCircle className="text-danger mt-0.5 size-5 shrink-0" aria-hidden />
          <p>
            <span className="text-foreground font-medium">
              Cancelled{booking.cancelledBy === "admin" ? " by CarSurf" : ""}.
            </span>{" "}
            {booking.cancelReason ? `Reason: ${booking.cancelReason}.` : ""} These dates are free
            for other renters again.
          </p>
        </Card>
      ) : null}

      {booking.status === "confirmed" ? (
        <Card className="text-muted-foreground flex items-start gap-3 p-4 text-sm">
          <CheckCircle2 className="text-success mt-0.5 size-5 shrink-0" aria-hidden />
          <p>
            <span className="text-foreground font-medium">Confirmed.</span> The car is reserved for
            you. Bring your driving licence and this reference to the pickup.
          </p>
        </Card>
      ) : null}

      {canCancel ? <CancelBooking bookingId={booking.id} /> : null}

      {booking.status === "completed" && booking.ownerId === user.id ? (
        booking.review ? (
          <Card className="flex flex-col gap-2 p-4 text-sm">
            <p className="font-semibold">Your review</p>
            <span
              className="flex"
              role="img"
              aria-label={`${booking.review.rating} out of 5 stars`}
            >
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={
                    i < booking.review!.rating
                      ? "fill-accent text-accent size-5"
                      : "text-border size-5"
                  }
                  aria-hidden
                />
              ))}
            </span>
            {booking.review.comment ? <p>{booking.review.comment}</p> : null}
            <p className="text-muted-foreground text-xs">Thanks for helping other renters.</p>
          </Card>
        ) : (
          <ReviewForm bookingId={booking.id} companyName={booking.company.name} />
        )
      ) : null}

      {booking.company.phone || booking.company.email ? (
        <Card className="flex flex-col gap-2 p-4 text-sm">
          <p className="font-semibold">Questions about your rental?</p>
          {booking.company.phone ? (
            <a
              href={`tel:${booking.company.phone}`}
              className="text-primary flex items-center gap-2"
            >
              <Phone className="size-4" aria-hidden />
              {booking.company.phone}
            </a>
          ) : null}
          {booking.company.email ? (
            <a
              href={`mailto:${booking.company.email}`}
              className="text-primary flex items-center gap-2"
            >
              <Mail className="size-4" aria-hidden />
              {booking.company.email}
            </a>
          ) : null}
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <ButtonLink href="/bookings" variant="outline">
          All my bookings
        </ButtonLink>
        <ButtonLink href="/cars" variant="ghost">
          Find another car
        </ButtonLink>
      </div>
    </div>
  );
}
