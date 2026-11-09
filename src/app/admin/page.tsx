import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Building2, CalendarCheck, Car, ClipboardList, Users, Wallet } from "lucide-react";
import { StatusBadge } from "@/components/bookings/booking-card";
import { Card, Skeleton } from "@/components/ui/misc";
import { listAdminBookings } from "@/lib/data/admin";
import { addDaysISO, formatDate, parseISODate, toISODate } from "@/lib/dates";
import { Booking, Car as CarModel, Company, CompanyApplication, User, connectDB } from "@/lib/db";
import { formatMoney } from "@/lib/utils";

export default function AdminDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-brand text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">An overview of CarSurf.</p>
      </div>
      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
        }
      >
        <Stats />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-72" />}>
        <Activity />
      </Suspense>
    </div>
  );
}

async function Stats() {
  await connection(); // live numbers: render at request time, never prerender
  await connectDB();
  const [
    companies,
    activeCompanies,
    cars,
    bookingsByStatus,
    pendingApplications,
    renters,
    revenue,
  ] = await Promise.all([
    Company.countDocuments(),
    Company.countDocuments({ status: "active" }),
    CarModel.countDocuments(),
    Booking.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    CompanyApplication.countDocuments({ status: "pending" }),
    User.countDocuments({ role: { $ne: "admin" } }),
    Booking.aggregate<{ _id: string; total: number }>([
      { $match: { status: { $in: ["completed", "confirmed"] } } },
      { $group: { _id: "$status", total: { $sum: "$totalCents" } } },
    ]),
  ]);

  const byStatus = Object.fromEntries(bookingsByStatus.map((b) => [b._id, b.count]));
  const totalBookings = bookingsByStatus.reduce((sum, b) => sum + b.count, 0);
  const revenueBy = Object.fromEntries(revenue.map((r) => [r._id, r.total]));

  const stats = [
    {
      label: "Companies",
      value: companies,
      detail: `${activeCompanies} active · ${companies - activeCompanies} inactive`,
      icon: Building2,
      href: "/admin/companies",
    },
    { label: "Cars", value: cars, detail: "Across all companies", icon: Car, href: "/admin/cars" },
    {
      label: "Bookings",
      value: totalBookings,
      detail: `${byStatus.pending ?? 0} pending · ${byStatus.confirmed ?? 0} confirmed · ${byStatus.completed ?? 0} completed · ${byStatus.cancelled ?? 0} cancelled`,
      icon: CalendarCheck,
      href: "/admin/bookings",
    },
    {
      label: "Revenue (completed)",
      value: formatMoney(revenueBy.completed ?? 0),
      detail: `${formatMoney(revenueBy.confirmed ?? 0)} more in confirmed bookings`,
      icon: Wallet,
      href: "/admin/bookings?status=completed",
    },
    {
      label: "Pending applications",
      value: pendingApplications,
      detail: "Companies waiting for review",
      icon: ClipboardList,
      href: "/admin/applications",
    },
    {
      label: "Renters",
      value: renters,
      detail: "Registered accounts",
      icon: Users,
      href: "/admin/users",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map(({ label, value, detail, icon: Icon, href }) => (
        <Link key={label} href={href} className="group">
          <Card className="group-hover:border-primary/40 flex h-full flex-col gap-2 p-5 transition-colors">
            <div className="text-muted-foreground flex items-center justify-between text-sm">
              {label}
              <Icon className="size-4" aria-hidden />
            </div>
            <p className="text-3xl font-semibold tracking-tight">{value}</p>
            <p className="text-muted-foreground text-xs">{detail}</p>
          </Card>
        </Link>
      ))}
    </div>
  );
}

async function Activity() {
  await connection();
  await connectDB();
  const today = toISODate(new Date());
  const [recent, pendingBookings, pendingApps, pickups] = await Promise.all([
    listAdminBookings({}),
    Booking.countDocuments({ status: "pending" }),
    CompanyApplication.countDocuments({ status: "pending" }),
    Booking.find({
      status: "confirmed",
      pickupDate: { $gte: parseISODate(today)!, $lte: parseISODate(addDaysISO(today, 7))! },
    })
      .sort({ pickupDate: 1 })
      .limit(8)
      .lean(),
  ]);

  const todo = [
    pendingBookings && {
      text: `${pendingBookings} booking${pendingBookings === 1 ? "" : "s"} awaiting confirmation`,
      href: "/admin/bookings?status=pending",
    },
    pendingApps && {
      text: `${pendingApps} compan${pendingApps === 1 ? "y" : "ies"} waiting for review`,
      href: "/admin/applications",
    },
  ].filter(Boolean) as { text: string; href: string }[];

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_22rem]">
      <Card className="flex flex-col gap-3 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Recent bookings</h2>
          <Link href="/admin/bookings" className="text-primary text-sm font-medium">
            View all
          </Link>
        </div>
        <ul className="divide-border divide-y">
          {recent.rows.slice(0, 6).map((b) => (
            <li key={b.id}>
              <Link
                href={`/admin/bookings/${b.id}`}
                className="hover:bg-surface-muted -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-sm"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">
                    {b.car} · {b.renter.name}
                  </span>
                  <span className="text-muted-foreground block truncate text-xs">
                    {b.reference} · {formatDate(b.pickupDate)} – {formatDate(b.returnDate)}
                  </span>
                </span>
                <StatusBadge status={b.status} />
              </Link>
            </li>
          ))}
        </ul>
      </Card>
      <div className="flex flex-col gap-5">
        <Card className="flex flex-col gap-3 p-5">
          <h2 className="font-semibold">Needs attention</h2>
          {todo.length ? (
            <ul className="flex flex-col gap-2">
              {todo.map((t) => (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    className="bg-warning-soft text-warning block rounded-xl px-3 py-2 text-sm font-medium"
                  >
                    {t.text} →
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">All caught up.</p>
          )}
        </Card>
        <Card className="flex flex-col gap-3 p-5">
          <h2 className="font-semibold">Pickups in the next 7 days</h2>
          {pickups.length ? (
            <ul className="flex flex-col gap-2 text-sm">
              {pickups.map((b) => (
                <li key={b._id.toString()}>
                  <Link href={`/admin/bookings/${b._id.toString()}`} className="hover:underline">
                    <span className="font-medium">{formatDate(b.pickupDate)}</span> ·{" "}
                    {b.carSnapshot?.make} {b.carSnapshot?.model} ·{" "}
                    <span className="text-muted-foreground">{b.companySnapshot?.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">No confirmed pickups this week.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
