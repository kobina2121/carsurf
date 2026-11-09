import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Mail } from "lucide-react";
import { AdminBookingActions } from "@/components/admin/booking-actions";
import { AdminPageHeader } from "@/components/admin/ui";
import { StatusBadge } from "@/components/bookings/booking-card";
import { CarPhoto } from "@/components/catalog/cards";
import { Card, Skeleton } from "@/components/ui/misc";
import { allowedActions } from "@/lib/bookings/status";
import { getAdminBooking } from "@/lib/data/admin";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Booking" };

const when = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

export default function AdminBookingPage({ params }: PageProps<"/admin/bookings/[id]">) {
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <Suspense fallback={<Skeleton className="h-[30rem]" />}>
        <Details params={params} />
      </Suspense>
    </div>
  );
}

async function Details({ params }: Pick<PageProps<"/admin/bookings/[id]">, "params">) {
  const { id } = await params;
  const b = await getAdminBooking(id);
  if (!b) notFound();
  const actions = allowedActions(b, { role: "admin" });

  return (
    <>
      <AdminPageHeader
        title={<span className="font-mono">{b.reference}</span>}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={b.status} />
            Booked {when.format(new Date(b.createdAt))}
          </span>
        }
        back={{ href: "/admin/bookings", label: "Bookings" }}
      />

      {actions.length ? (
        <Card className="flex flex-col gap-3 p-4 sm:p-5">
          <h2 className="font-semibold">Actions</h2>
          <AdminBookingActions bookingId={b.id} actions={actions} />
          {b.status === "confirmed" && !actions.includes("complete") ? (
            <p className="text-muted-foreground text-xs">
              &quot;Mark completed&quot; appears once the pickup date arrives.
            </p>
          ) : null}
        </Card>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Card className="flex flex-col gap-3 p-4 sm:p-5">
          <h2 className="font-semibold">Car</h2>
          <div className="flex gap-3">
            <div className="w-24 shrink-0 overflow-hidden rounded-lg">
              <CarPhoto url={b.photoUrl} alt="" />
            </div>
            <div className="min-w-0 text-sm">
              <Link href={`/admin/cars/${b.carId}`} className="font-medium hover:underline">
                {b.car} {b.carYear}
              </Link>
              <p>
                <Link
                  href={`/admin/companies/${b.company.id}`}
                  className="text-muted-foreground hover:underline"
                >
                  {b.company.name}
                </Link>
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <dt className="text-muted-foreground text-xs">Pickup</dt>
              <dd className="font-medium">{formatDate(b.pickupDate)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs">Return</dt>
              <dd className="font-medium">{formatDate(b.returnDate)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted-foreground text-xs">Location</dt>
              <dd className="font-medium">{b.pickupLocation}</dd>
            </div>
          </dl>
        </Card>

        <Card className="flex flex-col gap-3 p-4 sm:p-5">
          <h2 className="font-semibold">Renter</h2>
          <div className="text-sm">
            <p className="font-medium">{b.renter.name}</p>
            {b.renter.email ? (
              <a
                href={`mailto:${b.renter.email}?subject=${encodeURIComponent(`Your CarSurf booking ${b.reference}`)}`}
                className="text-primary mt-1 flex items-center gap-1.5"
              >
                <Mail className="size-4" aria-hidden />
                {b.renter.email}
              </a>
            ) : null}
          </div>
          <h2 className="mt-2 font-semibold">Payment</h2>
          <dl className="flex flex-col gap-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                {formatMoney(b.pricePerDayCents)} × {b.days} day{b.days === 1 ? "" : "s"}
              </dt>
              <dd className="font-semibold">{formatMoney(b.totalCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Method</dt>
              <dd>Pay at pickup ({b.paymentStatus})</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card className="flex flex-col gap-3 p-4 sm:p-5">
        <h2 className="font-semibold">History</h2>
        <ol className="flex flex-col gap-2 text-sm">
          {b.timeline.map((t) => (
            <li key={t.label} className="flex justify-between gap-3">
              <span>{t.label}</span>
              <span className="text-muted-foreground">{when.format(new Date(t.at))}</span>
            </li>
          ))}
        </ol>
        {b.cancelReason ? (
          <p className="text-muted-foreground text-sm">Cancellation reason: {b.cancelReason}</p>
        ) : null}
      </Card>
    </>
  );
}
