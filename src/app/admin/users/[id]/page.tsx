import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Mail } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/ui";
import { UserAccess } from "@/components/admin/user-access";
import { StatusBadge } from "@/components/bookings/booking-card";
import { Badge, Card, Skeleton } from "@/components/ui/misc";
import { getUser, listAdminBookings } from "@/lib/data/admin";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Renter" };

const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

export default function AdminUserPage({ params }: PageProps<"/admin/users/[id]">) {
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Details params={params} />
      </Suspense>
    </div>
  );
}

async function Details({ params }: Pick<PageProps<"/admin/users/[id]">, "params">) {
  const { id } = await params;
  const user = await getUser(id);
  if (!user) notFound();
  const { rows: bookings } = await listAdminBookings({ userId: id });

  return (
    <>
      <AdminPageHeader
        title={user.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {user.role === "admin" ? <Badge tone="primary">Admin</Badge> : <Badge>Renter</Badge>}
            {user.banned ? <Badge tone="danger">Disabled</Badge> : null}
            Joined {day.format(new Date(user.createdAt))}
          </span>
        }
        back={{ href: "/admin/users", label: "Renters" }}
      />

      <Card className="flex flex-col gap-3 p-4 sm:p-5">
        <a href={`mailto:${user.email}`} className="text-primary flex items-center gap-2 text-sm">
          <Mail className="size-4" aria-hidden />
          {user.email}
        </a>
        {user.banned && user.banReason ? (
          <p className="text-muted-foreground text-sm">Disabled: {user.banReason}</p>
        ) : null}
        {user.role !== "admin" ? <UserAccess userId={user.id} banned={user.banned} /> : null}
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">
          Bookings ({user.bookings}
          {user.upcoming ? `, ${user.upcoming} upcoming` : ""})
        </h2>
        {bookings.length ? (
          <ul className="border-border bg-surface divide-border divide-y overflow-hidden rounded-2xl border">
            {bookings.map((b) => (
              <li key={b.id}>
                <Link
                  href={`/admin/bookings/${b.id}`}
                  className="hover:bg-surface-muted flex flex-wrap items-center justify-between gap-2 p-4 text-sm transition-colors"
                >
                  <span className="min-w-0">
                    <span className="text-primary font-mono font-semibold">{b.reference}</span> ·{" "}
                    {b.car} · {formatDate(b.pickupDate)} – {formatDate(b.returnDate)}
                  </span>
                  <span className="flex items-center gap-2">
                    {formatMoney(b.totalCents)}
                    <StatusBadge status={b.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">No bookings yet.</p>
        )}
      </section>
    </>
  );
}
