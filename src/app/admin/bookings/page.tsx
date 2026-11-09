import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { AdminBookingActions } from "@/components/admin/booking-actions";
import { AdminPageHeader, FilterBar } from "@/components/admin/ui";
import { StatusBadge } from "@/components/bookings/booking-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { allowedActions } from "@/lib/bookings/status";
import { BOOKING_STATUSES } from "@/lib/constants";
import { companyOptions, listAdminBookings, type AdminBookingFilters } from "@/lib/data/admin";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Bookings" };

const STATUS_LABEL: Record<string, string> = {
  pending: "Awaiting confirmation",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function AdminBookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader title="Bookings" description="Confirm, cancel and complete bookings." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Bookings searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Bookings({ searchParams }: Pick<PageProps<"/admin/bookings">, "searchParams">) {
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  const filters: AdminBookingFilters = {
    q: str(sp.q),
    status: str(sp.status),
    companyId: str(sp.companyId),
    from: str(sp.from),
    to: str(sp.to),
    page: Number(str(sp.page)) || 1,
  };
  const [{ rows, total, page, pages }, companies] = await Promise.all([
    listAdminBookings(filters),
    companyOptions(),
  ]);

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...filters, page: p })) {
      if (v && !(k === "page" && v === 1)) params.set(k, String(v));
    }
    const qs = params.toString();
    return `/admin/bookings${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      {/* Quick status tabs */}
      <nav aria-label="Status" className="flex gap-1 overflow-x-auto">
        {["", ...BOOKING_STATUSES].map((s) => {
          const active = (filters.status ?? "") === s;
          const params = new URLSearchParams();
          if (s) params.set("status", s);
          return (
            <Link
              key={s || "all"}
              href={`/admin/bookings${params.size ? `?${params}` : ""}`}
              aria-current={active ? "page" : undefined}
              className={
                "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors " +
                (active
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface-muted text-muted-foreground hover:text-foreground")
              }
            >
              {s ? STATUS_LABEL[s] : "All"}
            </Link>
          );
        })}
      </nav>

      <FilterBar>
        <Input
          name="q"
          defaultValue={filters.q}
          placeholder="Reference, renter name or email"
          aria-label="Search bookings"
        />
        {filters.status ? <input type="hidden" name="status" value={filters.status} /> : null}
        <Select
          name="companyId"
          defaultValue={filters.companyId}
          aria-label="Company"
          className="sm:w-52"
        >
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Input
          type="date"
          name="from"
          defaultValue={filters.from}
          aria-label="Pickup from"
          title="Pickup from"
          className="sm:w-40"
        />
        <Input
          type="date"
          name="to"
          defaultValue={filters.to}
          aria-label="Pickup to"
          title="Pickup to"
          className="sm:w-40"
        />
        <Button type="submit" variant="outline">
          <Search className="size-4" aria-hidden />
          Filter
        </Button>
      </FilterBar>

      <p className="text-muted-foreground text-sm">
        {total} booking{total === 1 ? "" : "s"}
      </p>

      {rows.length ? (
        <ul className="border-border bg-surface divide-border divide-y overflow-hidden rounded-2xl border">
          {rows.map((b) => (
            <li
              key={b.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/bookings/${b.id}`}
                    className="text-primary font-mono text-sm font-semibold hover:underline"
                  >
                    {b.reference}
                  </Link>
                  <StatusBadge status={b.status} />
                </div>
                <p className="mt-1 truncate font-medium">
                  {b.car} <span className="text-muted-foreground">· {b.company.name}</span>
                </p>
                <p className="text-muted-foreground truncate text-sm">
                  {formatDate(b.pickupDate)} – {formatDate(b.returnDate)} · {b.days} day
                  {b.days === 1 ? "" : "s"} · {formatMoney(b.totalCents)}
                </p>
                <p className="text-muted-foreground truncate text-sm">
                  {b.renter.name} · {b.renter.email}
                </p>
              </div>
              <div className="shrink-0">
                <AdminBookingActions
                  compact
                  bookingId={b.id}
                  actions={allowedActions(b, { role: "admin" })}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No bookings found">Try a different filter.</EmptyState>
      )}

      {pages > 1 ? (
        <div className="flex items-center justify-between gap-2">
          {page > 1 ? (
            <ButtonLink href={pageHref(page - 1)} variant="outline" size="sm">
              <ChevronLeft className="size-4" aria-hidden />
              Newer
            </ButtonLink>
          ) : (
            <span />
          )}
          <span className="text-muted-foreground text-sm">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <ButtonLink href={pageHref(page + 1)} variant="outline" size="sm">
              Older
              <ChevronRight className="size-4" aria-hidden />
            </ButtonLink>
          ) : (
            <span />
          )}
        </div>
      ) : null}
    </>
  );
}
